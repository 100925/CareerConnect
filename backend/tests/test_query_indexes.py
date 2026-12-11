from portal_case import PortalCase
import database


class DashboardIndexTest(PortalCase):
    def test_dashboard_queries_can_use_indexes(self):
        database.init_db()
        with database.db() as conn:
            for table, column, index in [
                ("jobs", "owner", "idx_jobs_owner"),
                ("applications", "candidate", "idx_applications_candidate"),
            ]:
                plan = conn.execute(
                    f"EXPLAIN QUERY PLAN SELECT id FROM {table} WHERE {column}=?", (1,)
                ).fetchall()
                self.assertIn(index, " ".join(row["detail"] for row in plan))
