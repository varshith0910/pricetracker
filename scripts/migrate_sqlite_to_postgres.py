"""Copy the current PriceTracker SQLite database into an empty PostgreSQL database."""

import argparse
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import MetaData, Table, create_engine, func, inspect, select, text
from sqlalchemy.engine import make_url

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.database.database import Base
from app.database import models  # noqa: F401 - registers all ORM tables on Base.metadata


def postgres_url(value: str) -> str:
    url = make_url(value)
    if url.drivername in {"postgres", "postgresql"}:
        url = url.set(drivername="postgresql+psycopg")
    if not url.drivername.startswith("postgresql"):
        raise ValueError("Target URL must use PostgreSQL")
    return url.render_as_string(hide_password=False)


def main() -> None:
    load_dotenv()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--source",
        default=os.getenv("SQLITE_DATABASE_URL", "sqlite:///price_tracker.db"),
        help="SQLite SQLAlchemy URL (default: sqlite:///price_tracker.db)",
    )
    parser.add_argument(
        "--target-url",
        default=os.getenv("POSTGRES_DATABASE_URL") or os.getenv("DATABASE_URL"),
        help="PostgreSQL SQLAlchemy URL (or set POSTGRES_DATABASE_URL)",
    )
    args = parser.parse_args()
    if not args.target_url:
        parser.error("provide --target-url or set POSTGRES_DATABASE_URL")

    source = create_engine(args.source)
    target = create_engine(postgres_url(args.target_url))
    try:
        if source.dialect.name != "sqlite":
            parser.error("source URL must use SQLite")
        if not inspect(source).has_table("users") and not inspect(source).has_table("products"):
            parser.error("source SQLite database has no PriceTracker tables")

        Base.metadata.create_all(target)
        target_tables = Base.metadata.sorted_tables
        with target.connect() as connection:
            populated = [
                table.name
                for table in target_tables
                if connection.scalar(select(func.count()).select_from(table))
            ]
        if populated:
            parser.error(
                "target database must be empty; found rows in " + ", ".join(populated)
            )

        source_metadata = MetaData()
        copied = {}
        with source.connect() as source_connection, target.begin() as target_connection:
            for target_table in target_tables:
                if not inspect(source).has_table(target_table.name):
                    copied[target_table.name] = 0
                    continue
                source_table = Table(
                    target_table.name, source_metadata, autoload_with=source
                )
                column_names = [
                    column.name
                    for column in target_table.columns
                    if column.name in source_table.c
                ]
                rows = source_connection.execute(
                    select(*(source_table.c[name] for name in column_names))
                ).mappings().all()
                if rows:
                    target_connection.execute(
                        target_table.insert(),
                        [{name: row[name] for name in column_names} for row in rows],
                    )
                copied[target_table.name] = len(rows)

            for table in target_tables:
                if "id" in table.c:
                    target_connection.execute(text(
                        f"SELECT setval(pg_get_serial_sequence('{table.name}', 'id'), "
                        f"COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM {table.name}"
                    ))

        print("SQLite to PostgreSQL migration completed:")
        for table_name, count in copied.items():
            print(f"  {table_name}: {count} rows")
    finally:
        source.dispose()
        target.dispose()


if __name__ == "__main__":
    main()
