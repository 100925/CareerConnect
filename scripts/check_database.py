"""Check SQLite integrity and foreign keys without changing application data."""
import argparse
from contextlib import closing
from pathlib import Path
import sqlite3


def inspect(source: Path):
    with closing(sqlite3.connect(source.resolve(strict=True).as_uri() + "?mode=ro", uri=True)) as conn:
        problems = [row[0] for row in conn.execute("PRAGMA quick_check") if row[0] != "ok"]
        for table, row, parent, _ in conn.execute("PRAGMA foreign_key_check"):
            problems.append(f"{table} row {row} refers to a missing {parent} row")
        expected = {"users", "jobs", "applications", "bookmarks"}
        tables = {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        problems.extend(f"Missing table: {name}" for name in sorted(expected - tables))
        return problems


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("database", type=Path, nargs="?", default=Path(__file__).resolve().parents[1] / "backend" / "career.db")
    issues = inspect(parser.parse_args().database)
    print("\n".join(issues) if issues else "CareerConnect database checks passed")
    raise SystemExit(bool(issues))
