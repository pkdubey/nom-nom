"""Model Context Protocol (MCP) Tool Bindings for Nom Nom Agentic AI."""
from planner_agent import planner_agent, executor_agent


def list_mcp_tools() -> list[dict]:
    return [
        {"name": "nomnom_plan_wave", "description": "Find or anchor a Meal Wave matching dietary shield & budget."},
        {"name": "nomnom_execute_wave_join", "description": "Join Meal Wave after explicit human UPI confirmation."},
    ]


def call_mcp_tool(name: str, args: dict) -> dict:
    if name == "nomnom_plan_wave":
        return planner_agent(args["voice_prompt"], args["user_profile"], args["active_waves"])
    if name == "nomnom_execute_wave_join":
        return executor_agent(args["plan"], args["user_confirmed_upi"])
    raise ValueError(f"Unknown MCP tool: {name}")
