#!/bin/sh
set -e

RAW="${DB_URL:-${DATABASE_URL:-}}"
if [ -n "$RAW" ]; then
  case "$RAW" in
    jdbc:postgresql://*@*)
      # jdbc:postgresql://user:pass@host/db → jdbc:postgresql://host/db
      REST="${RAW#jdbc:postgresql://}"
      HOSTPART="${REST#*@}"
      JDBC="jdbc:postgresql://${HOSTPART}"
      ;;
    jdbc:*)
      JDBC="$RAW"
      ;;
    postgres://*|postgresql://*)
      REST="${RAW#postgres://}"
      REST="${REST#postgresql://}"
      # user:pass@host:port/db → host:port/db
      case "$REST" in
        *@*) HOSTPART="${REST#*@}" ;;
        *) HOSTPART="$REST" ;;
      esac
      JDBC="jdbc:postgresql://${HOSTPART}"
      ;;
    *)
      JDBC="$RAW"
      ;;
  esac

  case "$JDBC" in
    *\?*)
      case "$JDBC" in
        *sslmode=*) ;;
        *) JDBC="${JDBC}&sslmode=require" ;;
      esac
      ;;
    *)
      JDBC="${JDBC}?sslmode=require"
      ;;
  esac

  export DB_URL="$JDBC"
  export SPRING_DATASOURCE_URL="$JDBC"
fi

exec java $JAVA_OPTS -jar /app/app.jar
