#!/usr/bin/env bash
# Encrypted backup of one Chatsundere stack: both Postgres databases, the blob
# volume and the deployment directory (which holds irreplaceable secrets).
# Run it on the server, in the directory that holds deployment.env.
#
# Only the age PUBLIC key lives here, so neither this server nor whoever stores
# the copies can open a backup. Restore: obsidian/DEPLOYMENT.md, chapter 7.
#
#   BACKUP_AGE_RECIPIENT  required, the public key (age1…)
#   BACKUP_DIR            where backups go (default: ./backups)
#   BACKUP_KEEP           how many to keep here (default: 7)
# All three may also be set in ./backup.env.
set -euo pipefail
umask 077
cd "$(dirname "$0")"

fail() { echo "backup: $*" >&2; exit 1; }

[ -f deployment.env ] || fail "no deployment.env here — run this from the deployment directory"
# shellcheck disable=SC1091
if [ -f backup.env ]; then . ./backup.env; fi
RECIPIENT=${BACKUP_AGE_RECIPIENT:-}
DIR=${BACKUP_DIR:-$PWD/backups}
KEEP=${BACKUP_KEEP:-7}

for tool in docker age flock sha256sum gzip; do
  command -v "$tool" >/dev/null || fail "missing tool: $tool"
done
[ -n "$RECIPIENT" ] || fail "BACKUP_AGE_RECIPIENT is not set"
[[ "$KEEP" =~ ^[1-9][0-9]*$ ]] || fail "BACKUP_KEEP must be a positive number"
# Prove the key works before anything is stopped.
encrypt() { age -r "$RECIPIENT"; }
encrypt </dev/null >/dev/null || fail "BACKUP_AGE_RECIPIENT is not a valid age public key"

get() { grep -E "^$1=" deployment.env | head -1 | cut -d= -f2-; }
COMPOSE=(docker compose --env-file deployment.env -f docker-compose.yml)
INSTANCE=$(get INSTANCE_NAME)
PG_USER=$(get POSTGRES_USER)
VOLUME="${INSTANCE}_minio_data"
# `docker run -v` would silently create a missing volume and back up nothing.
docker volume inspect "$VOLUME" >/dev/null || fail "volume $VOLUME not found"

mkdir -p "$DIR"
DIR=$(cd "$DIR" && pwd)
exec 9>"$DIR/.lock"
flock -n 9 || fail "another backup is running"

NAME="$INSTANCE-$(date -u +%Y%m%dT%H%M%SZ)"
WORK="$DIR/$NAME.partial"
STOPPED=0
cleanup() {
  local status=$?
  trap - EXIT
  if [ "$STOPPED" = 1 ] && ! "${COMPOSE[@]}" start minio sync; then
    echo "backup: could NOT restart minio/sync — start them by hand" >&2
    status=1
  fi
  rm -rf "$WORK"
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
mkdir "$WORK"

# The pinned MinIO image can no longer be pulled, so a restore on a fresh host
# needs this copy, saved once. It is no secret, but encrypted all the same: age
# detects tampering, so the off-site store cannot swap in another image.
if [ ! -f "$DIR/minio-image.tar.gz.age" ]; then
  MINIO_IMAGE=$("${COMPOSE[@]}" config --images | grep -E '(^|/)minio/minio(:|@)' | head -1)
  docker save "$MINIO_IMAGE" | gzip | encrypt > "$DIR/minio-image.tar.gz.age.partial"
  mv "$DIR/minio-image.tar.gz.age.partial" "$DIR/minio-image.tar.gz.age"
fi

# postgres-init/ and the compose file belong to the secrets: together they
# rebuild the stack. DIR is excluded in case it lies inside this directory.
tar --exclude="./${DIR#"$PWD"/}" -cf - . | encrypt > "$WORK/config.tar.age"

# Records name blobs, so both must be from the same moment: sync (the only
# writer) and MinIO pause. Clients queue changes locally and catch up.
STOPPED=1
"${COMPOSE[@]}" stop sync minio
for db in auth_db sync_db; do
  "${COMPOSE[@]}" exec -T postgres pg_dump -U "$PG_USER" -Fc "$db" | encrypt > "$WORK/$db.dump.age"
done
docker run --rm --entrypoint tar -v "$VOLUME:/v:ro" postgres:16-alpine -C /v -cf - . |
  encrypt > "$WORK/minio_data.tar.age"
"${COMPOSE[@]}" start minio sync
STOPPED=0

(cd "$WORK" && sha256sum -- *.age > SHA256SUMS)
mv "$WORK" "$DIR/$NAME"

# Timestamps sort by name, so the oldest come first.
mapfile -t ALL < <(find "$DIR" -mindepth 1 -maxdepth 1 -type d -name "$INSTANCE-*T*Z" | sort)
for ((i = 0; i < ${#ALL[@]} - KEEP; i++)); do rm -rf -- "${ALL[$i]}"; done

echo "backup complete: $DIR/$NAME"
du -sh "$DIR/$NAME"
