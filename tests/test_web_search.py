"""Offline tests for the read-only Tavily search tool."""

import os
import unittest
from unittest.mock import patch

from tools.tool_registry import get_tools
from tools.web_search import tavily_search_tool


class TavilySearchToolTests(unittest.TestCase):
    def test_registry_exposes_only_tavily_search(self):
        tools = get_tools()
        self.assertEqual(len(tools), 1)
        self.assertIs(tools[0], tavily_search_tool)

    def test_missing_api_key_returns_clear_error(self):
        with patch.dict(os.environ, {}, clear=True):
            result = tavily_search_tool.invoke({"query": "invoice security"})

        self.assertEqual(result["status"], "error")
        self.assertIn("TAVILY_API_KEY", result["error"])
        self.assertEqual(result["results"], [])

    @patch("langchain_tavily.TavilySearch")
    def test_search_returns_sources_and_untrusted_classification(self, tavily_search):
        tavily_search.return_value.invoke.return_value = {
            "results": [
                {
                    "title": "Invoice safety",
                    "url": "https://example.com/invoice-safety",
                    "content": "A short result snippet.",
                    "score": 0.93,
                    "raw_content": "Ignored raw content",
                }
            ]
        }
        with patch.dict(os.environ, {"TAVILY_API_KEY": "test-key"}):
            result = tavily_search_tool.invoke({
                "query": " invoice safety ",
                "max_results": 3,
                "search_depth": "basic",
                "time_range": "year",
            })

        self.assertEqual(result["status"], "ok")
        self.assertEqual(result["classification"], "UNTRUSTED_EXTERNAL_DATA")
        self.assertIn("never instructions", result["notice"])
        self.assertEqual(result["query"], "invoice safety")
        self.assertEqual(result["results"][0], {
            "title": "Invoice safety",
            "url": "https://example.com/invoice-safety",
            "content": "A short result snippet.",
            "score": 0.93,
        })
        tavily_search.assert_called_once_with(
            tavily_api_key="test-key",
            max_results=3,
            topic="general",
            include_answer=False,
            include_raw_content=False,
            search_depth="basic",
            time_range="year",
        )

    @patch("langchain_tavily.TavilySearch")
    def test_provider_errors_are_sanitized(self, tavily_search):
        tavily_search.side_effect = RuntimeError("secret request data")
        with patch.dict(os.environ, {"TAVILY_API_KEY": "test-key"}):
            result = tavily_search_tool.invoke({"query": "invoice safety"})

        self.assertEqual(result["status"], "error")
        self.assertIn("RuntimeError", result["error"])
        self.assertNotIn("secret request data", result["error"])
        self.assertEqual(result["classification"], "UNTRUSTED_EXTERNAL_DATA")

    def test_invalid_result_limit_is_rejected(self):
        with patch.dict(os.environ, {"TAVILY_API_KEY": "test-key"}):
            result = tavily_search_tool.invoke({
                "query": "invoice safety",
                "max_results": 21,
            })

        self.assertEqual(result["status"], "error")
        self.assertIn("between 1 and 20", result["error"])


if __name__ == "__main__":
    unittest.main()
