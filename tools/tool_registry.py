"""Registry for reusable InvoiceGuard LangChain tools."""

from tools.web_search import tavily_search_tool


def get_tools():
    """Return the tools available for explicit future agent integration."""
    return [tavily_search_tool]
