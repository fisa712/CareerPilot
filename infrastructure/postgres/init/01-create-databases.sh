#!/bin/bash
set -e

echo "Creating CareerPilot database users and databases..."

psql -v ON_ERROR_STOP=1 \
    --username "$POSTGRES_USER" \
    --dbname "$POSTGRES_DB" \
    -v keycloak_user="$KEYCLOAK_DB_USER" \
    -v keycloak_password="$KEYCLOAK_DB_PASSWORD" \
    -v careerpilot_user="$CAREERPILOT_DB_USER" \
    -v careerpilot_password="$CAREERPILOT_DB_PASSWORD" <<'SQL'

-- Create Keycloak database user
SELECT format(
    'CREATE ROLE %I LOGIN PASSWORD %L',
    :'keycloak_user',
    :'keycloak_password'
) \gexec

-- Create CareerPilot database user
SELECT format(
    'CREATE ROLE %I LOGIN PASSWORD %L',
    :'careerpilot_user',
    :'careerpilot_password'
) \gexec

-- Create separate databases with their respective owners
SELECT format(
    'CREATE DATABASE %I OWNER %I',
    'keycloak_db',
    :'keycloak_user'
) \gexec

SELECT format(
    'CREATE DATABASE %I OWNER %I',
    'careerpilot_db',
    :'careerpilot_user'
) \gexec

SQL

echo "Both databases created successfully."
