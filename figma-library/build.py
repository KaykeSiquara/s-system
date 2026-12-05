"""Builds the S-System Figma library as a FigCraft script.

    python figma-library/build.py > script.json
    figcraft-cli run script.json --out figma-library/s-system.figcraft
    figcraft-cli convert figma-library/s-system.figcraft figma-library/s-system.fig
    figcraft-cli render figma-library/s-system.figcraft --page "Light and Dark" --out figma-library/preview-light-and-dark.png

Every colour is bound to a variable of the "S-System" collection (Light and
Dark modes), so switching a frame's mode shows the dark theme. The values come
from src/tokens/tokens.ts through scripts/figma-variables.mts.
"""
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONT = "IBM Plex Sans"
MONO = "JetBrains Mono"
steps = []
def step(command, params, as_=None):
    s = {"command": command, "params": params}
    if as_: s["as"] = as_
    steps.append(s)
def ref(name, field=None):
    r = {"$ref": name}
    if field: r["field"] = field
    return r
def V(name): return {"$var": f"color/{name}"}

def T(text, color="text", size=16, weight=400, name=None, width=None, mono=False):
    n = {"type": "text", "name": name or "Text", "text": text,
         "props": {"fontFamily": MONO if mono else FONT, "fontWeight": weight, "fontSize": size,
                   "lineHeight": "150%", "fill": V(color)}}
    if width: n["width"] = width
    return n
def Fr(name, children, layout="vertical", gap=8, pad=0, fill=None, stroke=None, radius=0,
       sizingH="hug", sizingV="hug", width=None, cross="min", main="min", type_="frame"):
    p = {"layout": layout, "gap": gap, "padding": pad, "crossAlign": cross, "mainAlign": main,
         "sizingH": sizingH, "sizingV": sizingV, "cornerRadius": radius,
         "fill": V(fill) if fill else "none", "stroke": V(stroke) if stroke else "none", "strokeWeight": 1}
    n = {"type": type_, "name": name, "props": p, "children": children}
    if width: n["width"] = width
    return n
def comp(as_, name, x, y, node):
    node = dict(node); node["type"] = "component"; node["name"] = name
    params = {**node, "x": x, "y": y}
    step("node.create", params, as_)
def combine(as_, names, set_name, x, y):
    step("component.combineVariants", {"ids": [ref(n) for n in names]}, as_)
    step("node.set", {"ids": [ref(as_)], "props": {"name": set_name, "x": x, "y": y}})
def text_prop(set_as, comps, path, prop):
    """A text property on a set, bound to the same text layer in each variant."""
    step("component.addProperty", {"id": ref(comps[0], path), "name": prop, "type": "text"})
    for c in comps[1:]:
        step("component.bindProperty", {"layer": ref(c, path), "property": prop})
def label(x, y, text):
    step("node.create", {"type": "text", "x": x, "y": y, "text": text,
         "props": {"fontFamily": FONT, "fontWeight": 600, "fontSize": 20, "fill": V("text")}})

# ---------------------------------------------------------------- variables
vars_ = json.loads(subprocess.check_output(
    ["npx", "tsx", "scripts/figma-variables.mts"], cwd=ROOT, shell=sys.platform == "win32"))
step("variable.createCollection", {"name": "S-System", "modes": ["Light", "Dark"]})
step("variable.createCollection", {"name": "S-System Scale", "modes": ["Value"]})
for name, light, dark in vars_["colors"]:
    step("variable.create", {"collection": "S-System", "name": f"color/{name}", "type": "color",
                             "values": {"Light": light, "Dark": dark}})
for name, value in vars_["numbers"]:
    step("variable.create", {"collection": "S-System Scale", "name": name, "type": "number", "value": value})

# ---------------------------------------------------------------- page 1: base
step("page.rename", {"name": "Components"})
step("page.setBackground", {"color": V("bg")})
label(0, -48, "Button")
VARIANTS = {"Primary": ("accent", "accent", "on-accent"), "Secondary": ("surface", "border-strong", "text"),
            "Ghost": (None, None, "text"), "Danger": ("danger-subtle", "danger", "danger")}
SIZES = {"sm": (32, 12, 14), "md": (40, 16, 16), "lg": (48, 24, 16)}
buttons = []
for i, (v, (f, s, t)) in enumerate(VARIANTS.items()):
    for j, (sz, (h, p, fs)) in enumerate(SIZES.items()):
        n = f"btn_{v}_{sz}"; buttons.append(n)
        node = Fr("", [T("Button", t, fs, 600, "Label")], "horizontal", 8, [0, p, 0, p], f, s, 8,
                  cross="center", main="center")
        node["props"]["height"] = h; node["props"]["sizingV"] = "fixed"
        comp(n, f"Variant={v}, Size={sz}", 24 + i * 150, 24 + j * 64, node)
combine("Button", buttons, "Button", 0, 0)
text_prop("Button", buttons, "children/0/id", "Label")

# Field
label(0, 296, "Field")
fields = []
for i, state in enumerate(["Default", "Error", "Disabled"]):
    border = {"Default": "border-strong", "Error": "danger", "Disabled": "border"}[state]
    kids = [T("Supplier email", "text", 14, 600, "Label"),
            Fr("Input", [T("compras@example.com", "text" if state != "Disabled" else "text-muted", 16, 400, "Value")],
               "horizontal", 8, [0, 12, 0, 12], "surface" if state != "Disabled" else "surface-sunken", border, 8,
               sizingH="fill", cross="center")]
    kids[1]["props"]["height"] = 40; kids[1]["props"]["sizingV"] = "fixed"
    if state == "Error":
        kids.append(T("✕ Enter an email address, like name@company.com", "danger", 14, 400, "Message", width=316))
    else:
        kids.append(T("The agent sends the approved message here.", "text-muted", 14, 400, "Hint", width=316))
    n = f"field_{state}"; fields.append(n)
    comp(n, f"State={state}", 24 + i * 340, 368, Fr("", kids, gap=6, width=316, sizingH="fixed"))
combine("Field", fields, "Field", 0, 344)

# Select and Checkbox
label(0, 520, "Select · Checkbox")
sel = Fr("", [T("Delivery", "text", 14, 600, "Label"),
              Fr("Control", [T("Within 5 business days", "text", 16, 400, "Value"), T("▾", "text-muted", 16, 400, "Chevron")],
                 "horizontal", 8, [0, 12, 0, 12], "surface", "border-strong", 8, sizingH="fill", cross="center", main="spaceBetween")],
         gap=6, width=316, sizingH="fixed")
sel["children"][1]["props"]["height"] = 40; sel["children"][1]["props"]["sizingV"] = "fixed"
comp("Select", "Select", 0, 568, sel)
cbs = []
for i, checked in enumerate(["true", "false"]):
    box = Fr("Box", [T("✓", "on-accent", 14, 700, "Check")] if checked == "true" else [], "horizontal", 0, 0,
             "accent" if checked == "true" else "surface", "accent" if checked == "true" else "border-strong", 4,
             sizingH="fixed", sizingV="fixed", cross="center", main="center", width=20)
    box["props"]["height"] = 20
    n = f"cb_{checked}"; cbs.append(n)
    comp(n, f"Checked={checked}", 380 + i * 260, 600, Fr("", [box, T("Ask before sending", "text", 16, 400, "Label")],
                                                         "horizontal", 8, 0, cross="center"))
combine("Checkbox", cbs, "Checkbox", 356, 576)

# Badge and Alert
label(0, 680, "Badge · Alert")
TONES = {"neutral": ("•", "surface-sunken", "text-muted", "border"), "info": ("i", "accent-subtle", "accent", "accent"),
         "success": ("✓", "success-subtle", "success", "success"), "warning": ("!", "warning-subtle", "warning", "warning"),
         "danger": ("✕", "danger-subtle", "danger", "danger"), "ai": ("✦", "ai-subtle", "ai", "ai")}
badges = []
for i, (tone, (sym, bg, fg, _)) in enumerate(TONES.items()):
    n = f"badge_{tone}"; badges.append(n)
    comp(n, f"Tone={tone}", 24 + i * 130, 752, Fr("", [T(sym, fg, 12, 700, "Symbol"), T("AI" if tone == "ai" else tone.capitalize(), fg, 12, 600, "Label")],
                                                  "horizontal", 4, [2, 8, 2, 8], bg, None, 999, cross="center"))
combine("Badge", badges, "Badge", 0, 728)
alerts = []
for i, tone in enumerate(["info", "success", "warning", "danger"]):
    sym, bg, fg, st = TONES[tone]
    title = {"info": "Prices updated", "success": "Order sent", "warning": "Quote expires tomorrow", "danger": "Invalid CNPJ"}[tone]
    body = {"info": "Two suppliers sent new quotes.", "success": "Supplier B confirmed the order.",
            "warning": "Supplier A's price holds until 6 Dec.", "danger": "Supplier C's tax ID does not exist."}[tone]
    n = f"alert_{tone}"; alerts.append(n)
    comp(n, f"Tone={tone}", 24 + i * 380, 840,
         Fr("", [T(sym, fg, 16, 700, "Symbol"), Fr("Text", [T(title, "text", 16, 600, "Title"), T(body, "text", 14, 400, "Body")], gap=2)],
            "horizontal", 12, 16, bg, st, 8, width=356, sizingH="fixed"))
combine("Alert", alerts, "Alert", 0, 816)

# Tabs
label(0, 970, "Tabs")
def tab(t, selected):
    n = Fr(t, [T(t, "text" if selected else "text-muted", 16, 600 if selected else 400, "Label")], "horizontal", 0, [10, 16, 10, 16])
    if selected:
        n["props"]["strokeSides"] = [0, 0, 2, 0]; n["props"]["stroke"] = V("accent"); n["props"]["strokeWeight"] = 2
    return n
comp("Tabs", "Tabs", 0, 1016, Fr("", [tab("Quotes", True), tab("Comparison", False), tab("Messages", False)],
                                  "horizontal", 0, 0))
step("node.set", {"ids": [ref("Tabs")], "props": {"strokeSides": [0, 0, 1, 0], "stroke": V("border"), "strokeWeight": 1}})

# Table
label(0, 1090, "Table")
def row(cells, header=False):
    kids = []
    for k, c in enumerate(cells):
        w = [200, 140, 140, 120][k]
        cell = Fr(f"Cell {k}", [T(c, "text-muted" if header else "text", 14, 600 if header else 400, "Value",
                                  mono=(k in (1, 2) and not header))], "horizontal", 0, [10, 12, 10, 12],
                  sizingH="fixed", width=w, main="max" if k in (1, 2) else "min")
        kids.append(cell)
    r = Fr("Header" if header else "Row", kids, "horizontal", 0, 0, "surface-sunken" if header else None)
    r["props"]["strokeSides"] = [0, 0, 1, 0]; r["props"]["stroke"] = V("border")
    return r
comp("Table", "Table", 0, 1136, Fr("", [row(["Supplier", "Unit price", "Total", "Delivery"], True),
                                        row(["Supplier A", "R$ 4,20", "R$ 2.100", "5 days"]),
                                        row(["Supplier B", "R$ 3,95", "R$ 1.975", "8 days"]),
                                        row(["Supplier C", "R$ 4,05", "R$ 2.025", "3 days"])],
                                    gap=0, fill="surface", stroke="border", radius=8))
step("node.set", {"ids": [ref("Table")], "props": {"clip": True}})

# Dialog and Toast
label(700, 970, "Dialog · Toast")
comp("Dialog", "Dialog", 700, 1016,
     Fr("", [T("Send the order to Supplier B?", "text", 22, 600, "Title"),
             T("The agent emails the order for 500 units at R$ 3,95. You can't undo a sent email.", "text-muted", 16, 400, "Body", width=392),
             Fr("Actions", [], "horizontal", 8, 0, sizingH="fill", main="max")],
        gap=12, pad=24, fill="surface", stroke="border", radius=12, width=440, sizingH="fixed"))
step("node.set", {"ids": [ref("Dialog")], "props": {"effects": [{"type": "dropShadow", "color": "#0000002e", "offset": [0, 12], "radius": 32}]}})
step("instance.create", {"component": ref("btn_Secondary_md"), "parent": ref("Dialog", "children/2/id")}, "dlg_cancel")
step("instance.setProperties", {"ids": [ref("dlg_cancel")], "properties": {"Label": "Cancel"}})
step("instance.create", {"component": ref("btn_Primary_md"), "parent": ref("Dialog", "children/2/id")}, "dlg_ok")
step("instance.setProperties", {"ids": [ref("dlg_ok")], "properties": {"Label": "Send order"}})
comp("Toast", "Toast", 700, 1260,
     Fr("", [T("✓", "success", 16, 700, "Symbol"), T("Order sent to Supplier B", "text", 16, 400, "Message"),
             T("Undo", "accent", 16, 600, "Action")], "horizontal", 12, [12, 16, 12, 16], "surface", "border", 8, cross="center"))
step("node.set", {"ids": [ref("Toast")], "props": {"effects": [{"type": "dropShadow", "color": "#00000024", "offset": [0, 6], "radius": 20}]}})


# ---------------------------------------------------------------- page 2: AI
step("page.add", {"name": "AI components"}, "ai_page")
step("page.select", {"id": ref("ai_page")})
step("page.setBackground", {"color": V("bg")})

# StreamingResponse: the states a reader sees
label(0, -48, "StreamingResponse")
ANSWER = "Supplier B is the cheapest at R$ 3,95 a unit, but delivers in 8 days. Supplier C costs R$ 0,10 more and delivers in 3."
STREAM = {"streaming": ("◐", "Writing…", "ai", ANSWER[:58] + "▍"), "done": ("●", "Response complete", "text-muted", ANSWER),
          "cancelled": ("–", "Response stopped", "text-muted", ANSWER[:58]), "error": ("✕", "The response failed. Try again.", "danger", ANSWER[:40])}
streams = []
for i, (state, (sym, status, color, text)) in enumerate(STREAM.items()):
    head = [T(sym, color, 14, 700, "Symbol"), T(status, color, 14, 600, "Status")]
    kids = [Fr("Header", head, "horizontal", 6, 0, cross="center"), T(text, "text", 16, 400, "Text", width=392)]
    if state == "streaming":
        kids.append(Fr("Actions", [], "horizontal", 8, 0))
    n = f"stream_{state}"; streams.append(n)
    comp(n, f"State={state}", 24 + i * 464, 24, Fr("", kids, gap=10, pad=20, fill="surface", stroke="border", radius=12,
                                                    width=440, sizingH="fixed"))
combine("StreamingResponse", streams, "StreamingResponse", 0, 0)
step("instance.create", {"component": ref("btn_Secondary_sm"), "parent": ref("stream_streaming", "children/2/id")}, "stop")
step("instance.setProperties", {"ids": [ref("stop")], "properties": {"Label": "Stop"}})

# ConfidenceIndicator: word and symbol, never colour alone
label(0, 260, "ConfidenceIndicator")
CONF = {"high": ("●●●", "High confidence", "success"), "medium": ("●●○", "Medium confidence", "warning"),
        "low": ("●○○", "Low confidence, check this", "danger")}
confs = []
for i, (lvl, (dots, word, color)) in enumerate(CONF.items()):
    n = f"conf_{lvl}"; confs.append(n)
    comp(n, f"Level={lvl}", 24 + i * 300, 332, Fr("", [T(dots, color, 14, 700, "Symbol"), T(word, "text", 14, 600, "Label")],
                                                   "horizontal", 8, [4, 10, 4, 10], "surface-sunken", None, 999, cross="center"))
combine("ConfidenceIndicator", confs, "ConfidenceIndicator", 0, 308)

# Citation: the marker in the text and the source it opens
label(0, 420, "Citation")
comp("Citation", "Citation", 0, 468,
     Fr("", [Fr("Sentence", [T("Supplier B charges R$ 3,95 a unit", "text", 16, 400, "Text"),
                             Fr("Marker", [T("1", "accent", 12, 700, "Index")], "horizontal", 0, [0, 6, 0, 6], "accent-subtle", None, 4)],
                "horizontal", 4, 0, cross="center"),
             Fr("Source", [T("Source 1", "text-muted", 12, 600, "Label"), T("Quote from Supplier B.pdf", "text", 14, 600, "Title"),
                           T("Page 1, line 12: “Preço unitário: R$ 3,95”", "text-muted", 14, 400, "Excerpt")],
                gap=2, pad=12, fill="surface-sunken", stroke="border", radius=8, sizingH="fill")],
        gap=10, width=440, sizingH="fixed"))

# ToolCallCard
label(0, 640, "ToolCallCard")
TOOLS = {"running": ("◌", "Running", "ai"), "done": ("✓", "Done", "success"), "error": ("✕", "Failed", "danger")}
tools = []
for i, (state, (sym, word, color)) in enumerate(TOOLS.items()):
    result = {"running": "Waiting for the registry…", "done": "CNPJ 12.345.678/0001-90 is active",
              "error": "The registry did not answer. The agent will retry once."}[state]
    n = f"tool_{state}"; tools.append(n)
    comp(n, f"State={state}", 24 + i * 404, 712,
         Fr("", [Fr("Header", [T("Checking the supplier's CNPJ", "text", 16, 600, "Title"),
                               Fr("Status", [T(sym, color, 14, 700, "Symbol"), T(word, color, 14, 600, "Word")], "horizontal", 4, 0, cross="center")],
                    "horizontal", 8, 0, sizingH="fill", main="spaceBetween", cross="center"),
                 T(result, "text-muted", 14, 400, "Result", width=340),
                 Fr("Details", [T("validate_cnpj", "text-muted", 12, 400, "Tool", mono=True),
                                T('{ "cnpj": "12.345.678/0001-90" }', "text", 12, 400, "Input", mono=True)],
                    gap=2, pad=10, fill="surface-sunken", radius=6, sizingH="fill")],
            gap=8, pad=16, fill="surface", stroke="border", radius=12, width=380, sizingH="fixed"))
combine("ToolCallCard", tools, "ToolCallCard", 0, 688)

# AgentPlan
label(0, 960, "AgentPlan")
PLAN = [("●", "Done", "success", "Read three quotes"), ("●", "Done", "success", "Compare total cost"),
        ("!", "Waiting for you", "warning", "Send the order to Supplier B"), ("○", "Not started", "text-muted", "Schedule delivery")]
steps_kids = []
for k, (sym, word, color, text) in enumerate(PLAN):
    steps_kids.append(Fr(f"Step {k+1}", [Fr("Marker", [T(sym, color, 16, 700, "Symbol")], "horizontal", 0, 0, sizingH="fixed", width=16, main="center"),
                                         Fr("Text", [T(f"{k+1}. {text}", "text", 16, 600 if word == "Waiting for you" else 400, "Title"),
                                                     T(word, color if color != "text-muted" else "text-muted", 14, 400, "Status")], gap=0)],
                         "horizontal", 10, 0))
comp("AgentPlan", "AgentPlan", 0, 1008,
     Fr("", [T("Plan", "text", 18, 600, "Heading")] + steps_kids, gap=12, pad=20, fill="surface", stroke="border",
        radius=12, width=420, sizingH="fixed"))

# ApprovalCard: a diff and the two decisions
label(500, 960, "ApprovalCard")
comp("ApprovalCard", "ApprovalCard", 500, 1008,
     Fr("", [Fr("Header", [T("✦", "ai", 16, 700, "Symbol"), T("Send the counter-offer to Supplier B", "text", 18, 600, "Action")],
                "horizontal", 8, 0, cross="center"),
             T("Unit price", "text-muted", 14, 600, "Field"),
             Fr("Removed", [T("Removed:", "danger", 14, 600, "Label"), T("R$ 3,95", "text", 14, 400, "Value", mono=True)],
                "horizontal", 8, [6, 10, 6, 10], "danger-subtle", None, 6, sizingH="fill"),
             Fr("Added", [T("Added:", "success", 14, 600, "Label"), T("R$ 3,70", "text", 14, 400, "Value", mono=True)],
                "horizontal", 8, [6, 10, 6, 10], "success-subtle", None, 6, sizingH="fill"),
             Fr("Actions", [], "horizontal", 8, 0, sizingH="fill", main="max")],
        gap=10, pad=20, fill="surface", stroke="border", radius=12, width=460, sizingH="fixed"))
step("instance.create", {"component": ref("btn_Secondary_md"), "parent": ref("ApprovalCard", "children/4/id")}, "rej")
step("instance.setProperties", {"ids": [ref("rej")], "properties": {"Label": "Reject"}})
step("instance.create", {"component": ref("btn_Primary_md"), "parent": ref("ApprovalCard", "children/4/id")}, "app")
step("instance.setProperties", {"ids": [ref("app")], "properties": {"Label": "Approve"}})

# ---------------------------------------------------------------- page 3: both themes
step("page.add", {"name": "Light and Dark"}, "theme_page")
step("page.select", {"id": ref("theme_page")})
step("page.setBackground", {"color": V("bg")})
for k, mode in enumerate(["Light", "Dark"]):
    step("node.create", {"type": "frame", "name": mode, "x": k * 560, "y": 0, "width": 520,
                         "props": {"layout": "vertical", "gap": 16, "padding": 24, "sizingV": "hug", "fill": V("bg")}}, f"th_{mode}")
    step("node.create", {"type": "text", "parent": ref(f"th_{mode}"), "text": mode,
                         "props": {"fontFamily": FONT, "fontWeight": 600, "fontSize": 20, "fill": V("text")}})
    for c in ["stream_streaming", "conf_low", "tool_done", "ApprovalCard", "alert_warning"]:
        step("instance.create", {"component": ref(c), "parent": ref(f"th_{mode}")})
    step("variable.setMode", {"ids": [ref(f"th_{mode}")], "collection": "S-System", "mode": mode})
step("page.select", {"index": 0})

print(json.dumps([{"command": "command.batch", "params": {"label": "Build S-System library", "commands": steps}}]))
