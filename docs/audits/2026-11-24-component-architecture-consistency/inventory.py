"""Regenerate the source indexes from a clean RizzyUI checkout. Python 3.10+."""
import csv
import json
import re
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[2]
files = subprocess.check_output(["git", "ls-files"], cwd=ROOT).decode().splitlines()
def read(p):
    return (ROOT / p).read_text(encoding="utf-8-sig", errors="replace")
def writecsv(name, rows, headers):
    with (OUT / name).open("w", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(headers)
        writer.writerows(rows)
def compact(items):
    return " | ".join(dict.fromkeys(items))
def lines_for(s, rx):
    return [f"{i}: {line.strip()}" for i,line in enumerate(s.splitlines(),1) if re.search(rx,line)]
lib="src/RizzyUI/Components/"
js="packages/rizzyui/src/js/"
src={p:read(p) for p in files if p.endswith((".razor",".cs",".js",".ts",".mjs",".md",".json")) and not any(k in p for k in ["/wwwroot/","/dist/","/vendor/","/highlightjs-plugin/"]) and "package-lock" not in p}
def textof(p):return src.get(p,"")
def refs(name,paths):
    rx=re.compile(r"(?<![\w])"+re.escape(name)+r"(?![\w])")
    return [p for p in paths if rx.search(src[p])]
docs=[p for p in src if p.startswith("src/RizzyUI.Docs/Components/Pages/")]
tests=[p for p in src if any(k in p for k in ["RizzyUI.Tests/","/tests/","/__tests__/"]) and p.endswith((".js",".ts",".cs",".mjs"))]
raz=[p for p in src if p.startswith(lib) and p.endswith(".razor") and Path(p).stem!="_Imports"]
cs=[p for p in src if p.startswith(lib) and p.endswith(".cs") and not p.endswith(".razor.cs") and re.search(r"public\s+(?:sealed\s+|partial\s+)*class\s+\w+(?:<[^>]+>)?\s*:\s*(?:ComponentBase|InputBase)\b",src[p])]
manifest=dict(re.findall(r"^\s+(\w+): '([^']+)'",src[js+"runtime/componentBundleManifest.js"],re.M))
exports={}
for p,s in src.items():
    if p.startswith(js+"bundles/"):
        for names,mod in re.findall(r"export\s*\{([^}]+)\}\s*from\s*['\"]([^'\"]+)",s):
            for name in names.split(","):
                exports.setdefault(name.strip().split()[-1],[]).append((Path(p).stem,(ROOT/Path(p).parent/mod).resolve().relative_to(ROOT).as_posix()))
rows=[]; rich=[]; named_runtime=defaultdict(list)
for p in sorted(raz+cs):
    name=Path(p).stem
    behind=p+".cs" if p+".cs" in src else ""
    s=src[p]+"\n"+textof(behind)
    family=next((x for x in reversed(Path(p).parts[3:-1]) if x.startswith("Rz")),name)
    cat=Path(p).parts[3] if len(Path(p).parts)>4 else "Infrastructure"
    tokens=set(re.findall(r"\b(?:rz[A-Z]\w+|accordionItem)\b",s))
    factories=sorted(tokens & manifest.keys())
    if not factories and "x-data" in s and name=="RzAlpineComponent":factories=["application module"]
    for f in factories:named_runtime[f].append(name)
    caps=[]
    def flag(condition,label):
        if condition:caps.append(label)
    flag(bool(factories),"state owner / factory reference")
    flag("AsChild" in s,"AsChild")
    flag(bool(re.search(r'x-teleport|<template[^>]+teleport',s)),"teleport")
    flag(bool(re.search(r'<(?:input|select|textarea|form)\b|InputBase|InputText|InputRadio|InputSelect|RzInput',s)),"form / native input")
    flag("CascadingParameter" in s or "<CascadingValue" in s,"compound")
    flag(any(x in family for x in ["Sheet","Dialog","Popover","Dropdown","Tooltip","Menubar"]),"overlay family")
    flag(any(x in family for x in ["Calendar","Combobox","Chart","DateEdit","Carousel","ColorPicker","DataTable"]),"widget / stateful family")
    flag(bool(re.search(r'x-on:|x-bind:|x-show|x-model|data-rz-|x-ref',s)),"declarative behavior / part")
    flag(cat in ("Theme","Interactivity","Infrastructure"),"infrastructure")
    if not caps:caps.append("SSR / presentation or delegated behavior")
    ds=refs(name,docs)
    ts=refs(name,tests)
    facpaths=[f"{bundle}: {file}" for f in factories for bundle,file in exports.get(f,[])]
    params=re.findall(r'\[(?:[^\]\n]*,\s*)?(?:Parameter|CascadingParameter)(?:Attribute)?\b[^\]]*\]\s*(?:\[[^\]]+\]\s*)*public\s+(?:override\s+|virtual\s+|new\s+)?[^\n{;=]+?\s+(\w+)\s*\{',s)
    row=[name,family,cat,compact(caps),p,behind,compact(factories),compact(facpaths),compact(ds),compact(ts),compact(params)]
    rows.append(row)
    rich.append(dict(component=name,source=p,related_source=[q for q in src if q.startswith(str(Path(p).parent).replace("\\","/")+"/Styling/")],base=lines_for(s,r"@inherits|public .*class .* :"),configuration=lines_for(s,r'data-[\w-]+\s*=|\["data-'),parts=lines_for(s,r'x-ref|data-alpine-root|data-for=|ChildRootId|x-teleport|data-slot'),attributes=lines_for(s,r'@attributes|GetComponentAttributes|x-on:|x-bind:|x-model'),slots=lines_for(s,r'\[Slot\('),declared_parameters=params))
writecsv("components.csv",rows,["component","family","category","capabilities (source signals)","primary source","code behind","factory references","bundle and factory source","docs mentioning type","test sources mentioning type","declared parameters (lexical)"])
(OUT/"component-details.json").write_text(json.dumps(rich,ensure_ascii=False,indent=1),encoding="utf-8")
bundle_rows=[]
for f in sorted(set(exports)|set(manifest)):
    bundle_rows.append([f,manifest.get(f,""),compact(b for b,_ in exports.get(f,[])),compact(p for _,p in exports.get(f,[])),compact(named_runtime[f])])
writecsv("bundles.csv",bundle_rows,["export or manifest key","manifest bundle","exporting bundles","source","Razor or code-behind references"])
runtime=[p for p in src if p.startswith(js) and p.endswith(".js") and not any(k in p for k in ["/__tests__/","/loadjs/"])]
sources=[p for p in src if p.startswith("src/RizzyUI/") or p in runtime]
patterns={
"event":r"\$dispatch\(|dispatchEvent[?.(]|new (CustomEvent|Event)\(|addEventListener[?.(]|removeEventListener[?.(]|x-on:|HX-Trigger|rz:[\w:-]+",
"resource":r"addEventListener|removeEventListener|new (Mutation|Resize|Intersection)Observer|\.disconnect\(|requestAnimationFrame|cancelAnimationFrame|setTimeout|clearTimeout|setInterval|clearInterval|\$watch\(|autoUpdate\(|\brequire\(|\bfetch\(|AbortController|\.abort\(|new (window\.)?(Chart|TomSelect|Calendar|Swiper)|\.destroy\(|\.dispose\(|registerLayer\(|registerDismissableLayer|createFocusScope|\.deactivate\(|\.activate\(|\.observe\(|destroy\(\)\s*\{|appendChild\(|\.remove\(",
"discovery":r"\.querySelector|\.closest[?.(]|getElementById|_x_\w+|Alpine\.\$data|closestDataStack|addScopeToNode|data-alpine-root|data-for="}
for label,pattern in patterns.items():
    found=[]
    for p in (sources if label=="event" else runtime):
        lines=src[p].splitlines()
        for i,line in enumerate(lines):
            if line.lstrip().startswith(("*","//","///","@*","<!--")):continue
            if re.search(pattern,line):
                found.append([p,i+1,line.strip(), " ".join(x.strip() for x in lines[i+1:i+4])[:400]])
    writecsv(label+"-sites.csv",found,["path","line","statement","following context"])
factoryrows=[]
for p in sorted(runtime):
    if "/lib/components/" not in p:continue
    s=src[p]
    factoryrows.append([p,compact(f for f,entries in exports.items() if any(q==p for _,q in entries)),compact(lines_for(s,r'^\s*(?:async )?(?:init|destroy)\(')),compact(lines_for(s,r'^import ')),compact(lines_for(s,r'^\s{8}(?:async |get |set )?[a-zA-Z_$]\w*\([^)]*\)\s*\{')),compact(lines_for(s,r'^\s{8}[\w$]+:\s*')),compact(lines_for(s,r'\$watch\(|\.destroy\(|disconnect\(|removeEventListener|clearTimeout|cancelAnimationFrame|\.abort\('))])
writecsv("factories.csv",factoryrows,["factory module","manifest exports","lifecycle hooks","direct dependencies","methods (visibility requires docs)","initial fields","watch and disposal evidence"])
nav=src["src/RizzyUI.Docs/Components/ComponentList.razor"]
navrows=[]
for title,href in re.findall(r'new\("([^"]+)",\s*"([^"]+)"',nav):
    pages=[p for p in docs if re.search(r'@page\s+"'+re.escape(href)+r'"',src[p],re.I)]
    navrows.append([title,href,compact(pages),compact(row[0] for row in rows if any(pg in row[8].split(" | ") for pg in pages))])
writecsv("navigation.csv",navrows,["navigation label","route","matching page","types mentioned on linked page"])
print("Razor",len(raz),"C# only",len(cs),"families",len(set(r[1] for r in rows)),"registered",len(manifest),"bundles",len(set(manifest.values())),"factory modules",len(factoryrows),"nav",len(navrows),"nav unresolved",sum(not r[2] for r in navrows))
print("C# only",cs,"bundle differences",[(r[0],r[1],r[2]) for r in bundle_rows if r[1]!=r[2]])
print("by category",dict(Counter(r[2] for r in rows)))
print("no exact source usage", [r[0] for r in bundle_rows if not r[4]])
# Bind literal contract names to runtime, consumer, documentation and test occurrences.
core_plus=[p for p in src if p in runtime or p.startswith("src/RizzyUI/") or p.startswith("samples/Summit/") or p in docs or p in tests or p.startswith("docs/engineering/")]
event_name_rx=re.compile(r"(?<![\w-])(?:rz:[a-z][a-z0-9-]*(?::[a-z][a-z0-9-]*)*|screen:change)(?![\w:-])")
names=set()
locations=defaultdict(lambda:defaultdict(list))
for p in core_plus:
    for i,line in enumerate(src[p].splitlines(),1):
        for value in set(event_name_rx.findall(line)):
            group="runtime" if p in runtime else "render/server" if p.startswith("src/RizzyUI/") else "tests" if p in tests else "Summit" if p.startswith("samples/Summit/") else "documentation"
            locations[value][group].append(f"{p}:{i}")
            if group in ("runtime","render/server"):names.add(value)
calendar=js+"lib/components/rzCalendar.js"
for i,line in enumerate(src[calendar].splitlines(),1):
    m=re.search(r"this\.dispatchCalendarEvent\('([^']+)'",line)
    if m:
        name="rz:calendar:"+m.group(1)
        locations[name]["runtime"].append(f"{calendar}:{i}")
        names.add(name)
def route(name):
    if name in ("rz:dialog-close","rz:sheet-close"): return "overlay command","window; optional detail.id, live broadcast without id"
    if name.startswith("rz:toast"):return ("manager command","application/server to manager") if name.split(":")[-1] in ("toast","show","update","dismiss","clear","batch") else ("manager notification","window")
    if name.startswith("rz:modal-"):return "dialog lifecycle notification","state element, bubbles; only before-open/close veto"
    if name.startswith("rz:calendar:"):return "widget/provider coordination or notification","source DOM and logical provider when teleported; range-complete can mirror to source"
    if name.startswith("rz:datatable:"):return "table state notification","state element, bubbles"
    if name.startswith("rz:menubar:"):return "item notification","item and detached menubar owner, bubbles"
    if name in ("rz:init","rz:ready","rz:module-error"):return "runtime notification","document"
    if name=="rz:theme-change":return "theme notification","window"
    if name=="rz:dismiss":return "internal layer coordination","layer element, bubbling and cancelable"
    if name.startswith(("rz:tabs-","rz:sheet:","rz:toggle:","rz:command:","rz:combobox:","rz:file-input:","rz:inputotp:","rz:sidebar:","rz:copy","rz:colorpicker:","screen:")):return "component or directive notification","see dispatch site and report 02; instance unless mirrored"
    return "literal reference; verify contract","do not infer public API from a string"
er=[]
for name in sorted(names):
    kind,target=route(name)
    er.append([name,kind,target]+[compact(locations[name][key]) for key in ("runtime","render/server","tests","Summit","documentation")])
writecsv("event-contracts.csv",er,["name","role","target and scope","runtime sites incl. consumption","Razor and server sites","test references","Summit references","docs references"])
families=defaultdict(list)
for row in rows:families[row[1]].append(row)
frows=[]
for family,group in sorted(families.items()):
    caps=set(x for r in group for x in r[3].split(" | "))
    facs=sorted({x for r in group for x in r[6].split(" | ") if x})
    suite=["SSR markup, attributes, effective ID and slots"]
    if facs:suite.extend(["standard/CSP startup","sibling independence","HTMX replacement and removal"])
    if "compound" in caps:suite.append("owned child identity and valid nesting")
    if "AsChild" in caps:suite.append("single child, caller handler and effective ID")
    if "overlay family" in caps:suite.append("keyboard, stack, teleport, focus return")
    if "form / native input" in caps:suite.append("name, disabled and actual FormData")
    if "widget / stateful family" in caps:suite.append("adapter lifecycle or state transport as applicable")
    direct=sorted(set(p for r in group for p in r[9].split(" | ") if p))
    runtime_tests=sorted(set(p for f in facs for p in refs(f,tests)))
    frows.append([family,len(group),compact(r[0] for r in group),compact(facs),compact(suite),compact(direct+runtime_tests),"source indexed; see findings for verified scenarios","P4c; specialized pilots in implementation plan"])
writecsv("family-conformance.csv",frows,["directory grouping","rows","components and parts","factory names","applicable checks for review","direct test references","audit evidence status","work package"])

# Forwarded dictionaries and literal markup are different entry points for the same policy.
handlers=[]
for p in sorted(s for s in src if s.startswith(lib) and s.endswith((".razor",".razor.cs"))):
    for i,line in enumerate(src[p].splitlines(),1):
        if line.lstrip().startswith(("//","@*","<!--","*")):continue
        for m in re.finditer(r'(?:x-on:|(?<=\s)@)([a-z][\w:-]*(?:\.[\w{}-]+)*)(?=["\s=\]])',line):
            if not m.group().startswith("x-on:") and not re.search(r'@[a-z][\w.:{}-]*\s*=\s*"',line[m.start():]):continue
            event=m.group(1)
            if m.group().startswith("@") and event.split(".",1)[0] in {"attributes","ref","key","bind","formname","rendermode","typeparam","using","inherits","namespace","page","inject","implements","layout","preservewhitespace"}:
                continue
            detail="Check simultaneous caller handler on the same effective element, both Alpine builds and one delivery after replacement."
            decision="Retain when coexistence is characterized; move to instance listener if collision is proven."
            if '.window' in event or '.document' in event or '.outside' in event:
                decision="Review with layer/gesture ownership; preserve target, modifiers, ordering and disposal."
            if ".prevent" in event or ".stop" in event:
                detail+=" Preserve native default prevention, propagation and keyboard outcome."
            if "DropdownMenu.razor" in p and "escape.window" in event:
                decision="Migrate proven overlapping Escape path with the dismissal layer (CAC-014)."
            handlers.append([p,i,event,line.strip(),"code-behind forwarded attributes" if p.endswith(".cs") else "Razor markup",decision,detail])
writecsv("internal-handlers.csv",handlers,["path","line","event and modifiers","statement","source path","migration assessment","required behavioral check"])
