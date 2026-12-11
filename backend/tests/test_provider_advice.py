import io
import json
import os
from unittest.mock import patch

from portal_case import PortalCase


class ProviderAdviceTest(PortalCase):
    def test_multipart_and_empty_replies(self):
        account = self.account("candidate")
        cases = [
            (
                [
                    {"text": " First "},
                    {"text": "ignored", "thought": True},
                    {"text": "Second"},
                ],
                200,
            ),
            ([{"text": "   "}, {"text": None}], 502),
        ]
        for parts, status in cases:
            payload = {"candidates": [{"content": {"parts": parts}}]}
            response = io.BytesIO(json.dumps(payload).encode())
            with (
                self.subTest(status=status),
                patch.dict(os.environ, {"GEMINI_API_KEY": "fixture"}),
                patch("urllib.request.urlopen", return_value=response),
            ):
                result = self.client.post(
                    "/coach", headers=account, json={"skills": "SQL"}
                )
                self.assertEqual(result.status_code, status)
                if status == 200:
                    self.assertEqual(result.json()["advice"], "First\n\nSecond")
