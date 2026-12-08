import os
import unittest
from playwright.sync_api import sync_playwright


class PortalBrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = sync_playwright().start()
        cls.browser = cls.engine.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        cls.url = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173")

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.engine.stop()

    def setUp(self):
        self.page = self.browser.new_page()
        self.addCleanup(self.page.close)
        self.job = dict(id=1, title="Developer", location="Remote", company="Orchid",
                        skills="SQL, Python", description="Build reporting tools.")
        self.profile = dict(id=2, name="Demo Candidate", role="candidate", skills="SQL")
        self.routes = {"/jobs": [self.job], "/bookmarks": [self.job], "/me": self.profile,
                       "/applications": [], "/recommendations": []}

        def serve(route):
            from urllib.parse import urlsplit
            path = urlsplit(route.request.url).path
            if path not in self.routes:
                return route.fulfill(status=404, json={"detail": "Unconfigured test route"})
            route.fulfill(status=200, json=self.routes[path])
        self.page.route("**/127.0.0.1:8000/**", serve)

    def open_signed_in(self):
        self.page.add_init_script("sessionStorage.setItem('token','browser-test')")
        self.page.goto(self.url)
        self.page.get_by_text("Welcome, Demo Candidate", exact=False).wait_for()

    def test_search_results_and_navigation(self):
        self.page.goto(self.url)
        self.page.get_by_role("heading", name="Developer").wait_for()
        self.page.get_by_role("button", name="Sign in").click()
        self.page.get_by_role("textbox", name="Email").wait_for()
        self.assertEqual(self.page.get_by_role("heading", name="Developer").count(), 0)

    def test_saved_job_comparison(self):
        self.open_signed_in()
        self.page.get_by_role("button", name="Career tools").click()
        self.page.get_by_role("button", name="Open Compare saved jobs").click()
        self.page.get_by_role("checkbox", name="Developer at Orchid").check()
        table = self.page.get_by_role("table", name="Saved job comparison")
        self.assertTrue(table.get_by_role("cell", name="Remote").is_visible())

    def test_practice_answers_and_review_points(self):
        self.page.goto(self.url)
        self.page.get_by_role("button", name="Career tools").click()
        self.page.get_by_role("button", name="Open Interview practice").click()
        self.page.get_by_label("Practice topic").select_option(label="Behavioral interviews")
        first = self.page.locator("article").first
        first.get_by_label("Your practice answer").fill("I communicated the delay and revised the plan.")
        first.get_by_role("button", name="Review my answer").click()
        self.assertTrue(first.get_by_role("heading", name="Check your reasoning").is_visible())
        first.get_by_role("button", name="Hide review points").click()
        self.assertEqual(first.get_by_label("Your practice answer").input_value(),
                         "I communicated the delay and revised the plan.")

    def test_failed_job_query_can_be_retried(self):
        self.page.route("**/127.0.0.1:8000/jobs**",
                        lambda route: route.fulfill(status=503, json={"detail":"Temporarily offline"}),
                        times=1)
        self.page.goto(self.url)
        self.page.get_by_role("button", name="Retry").click()
        self.page.get_by_role("heading", name="Developer").wait_for()
