#!/bin/sh
set -e

RAW="${DB_URL:-${DATABASE_URL:-}}"
if [ -n "$RAW" ]; then
  case "$RAW" in
    jdbc:*)
      JDBC="$RAW"
      ;;
    postgres://*|postgresql://*)
      REST="${RAW#postgres://}"
      REST="${REST#postgresql://}"
      JDBC="jdbc:postgresql://${REST}"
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
      ;;
    *)
      JDBC="$RAW"
      ;;
  esac
  export DB_URL="$JDBC"
  export SPRING_DATASOURCE_URL="$JDBC"
fi

exec java $JAVA_OPTS -jar /app/app.jar
