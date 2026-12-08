"""Create a consistent CareerConnect SQLite backup. Run with --help for options."""
import argparse
from contextlib import closing
from pathlib import Path
import sqlite3
import tempfile
import os


def backup(source: Path, destination: Path):
    source = source.resolve(strict=True)
    destination = destination.resolve()
    if destination.exists():
        raise FileExistsError(f"Choose a new backup filename: {destination}")
    with tempfile.TemporaryDirectory(dir=destination.parent) as temporary:
        staging = Path(temporary) / "backup.db"
        with closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as live:
            with closing(sqlite3.connect(staging)) as copy:
                live.backup(copy)
                if copy.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                    raise ValueError("Backup integrity check failed")
        # Publishing with a hard link fails atomically if another backup won the race.
        os.link(staging, destination)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="New .db backup path")
    parser.add_argument("--source", type=Path, default=Path(__file__).resolve().parents[1] / "backend" / "career.db")
    args = parser.parse_args()
    backup(args.source, args.destination)
    print(f"Backup written to {args.destination}")
