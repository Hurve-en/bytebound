import type { Lesson } from "./content";
import { practiceSet } from "./practiceSet";

export const apiPractice: Lesson[] = [
  ...practiceSet("api", "Easy", [
    [
      "status_family",
      "Classify a response",
      "Given an integer HTTP status from 100 to 599, return its family as text like 2xx.",
      "return str(x // 100) + 'xx'",
      "Integer division keeps the hundreds digit shared by a response family.",
      [201, "2xx"],
      [404, "4xx"],
      [503, "5xx"],
    ],
    [
      "successful_response",
      "Check the entire success range",
      "Return a Boolean indicating whether the integer response status is between 200 and 299 inclusive.",
      "return 200 <= x < 300",
      "Success includes creation and no-content responses, not only 200.",
      [204, true],
      [199, false],
      [300, false],
      [299, true],
    ],
    [
      "creation_path",
      "Return a resource location",
      "Given a positive integer ID, return its relative path under /v1/orders/ with no trailing slash.",
      "return '/v1/orders/' + str(x)",
      "A create response can use this path in its Location header.",
      [1, "/v1/orders/1"],
      [20, "/v1/orders/20"],
      [903, "/v1/orders/903"],
    ],
    [
      "request_trace",
      "Read a trace identifier",
      "Given a dictionary of lowercase HTTP headers, return x-request-id as supplied or the string unknown if absent. Preserve empty strings.",
      "return x.get('x-request-id', 'unknown')",
      "A default on get handles an absent key without discarding an empty value.",
      [{ "x-request-id": "req-32" }, "req-32"],
      [{}, "unknown"],
      [{ "x-request-id": "" }, ""],
    ],
    [
      "page_offset",
      "Translate a page to an offset",
      "Given [one-based page, positive page size], return how many records to skip before fetching that page.",
      "page, size = x\nreturn (page - 1) * size",
      "Only pages preceding the requested one contribute to the offset.",
      [[1, 10], 0],
      [[3, 25], 50],
      [[8, 1], 7],
    ],
    [
      "content_bytes",
      "Count response bytes",
      "Given a response body as text, return the length of its UTF-8 encoding in bytes.",
      "return len(x.encode('utf-8'))",
      "Content-Length counts bytes. A Unicode character may occupy several bytes.",
      ["Hi", 2],
      ["café", 5],
      ["", 0],
      ["🚀", 4],
    ],
    [
      "envelope_count",
      "Count results on this page",
      "Given a response dictionary with an items list and a total across pages, return only the number of items on this page.",
      "return len(x['items'])",
      "The total field can be larger than the page actually received.",
      [{ items: [1, 2], total: 90 }, 2],
      [{ items: [], total: 4 }, 0],
      [{ items: ["a"], total: 1 }, 1],
    ],
    [
      "has_cursor",
      "Detect another page",
      "Given a response dictionary, return true only when next is a nonempty string. The field may be null or missing.",
      "return bool(x.get('next'))",
      "For this contract null, an absent key and empty text all signal the last page.",
      [{ next: "0" }, true],
      [{ next: null }, false],
      [{}, false],
      [{ next: "" }, false],
    ],
    [
      "read_verb",
      "Recognize read operations",
      "Given a method string, return true for GET or HEAD regardless of case, false for other methods. Follow this service’s normalization rule.",
      "return x.upper() in ('GET', 'HEAD')",
      "The service groups metadata checks with reads, so HEAD belongs beside GET.",
      ["get", true],
      ["HEAD", true],
      ["POST", false],
    ],
  ]),
  ...practiceSet("api", "Medium", [
    [
      "media_kind",
      "Recognize JSON media types",
      "Given a Content-Type value, ignore parameters after the first semicolon, surrounding spaces and case. Return true for application/json or application subtypes ending in +json.",
      "kind = x.split(';', 1)[0].strip().lower()\nreturn kind == 'application/json' or (kind.startswith('application/') and kind.endswith('+json'))",
      "Match the media type separately from encoding parameters and vendor suffixes.",
      ["Application/JSON; charset=utf-8", true],
      ["application/problem+json", true],
      ["text/json", false],
      ["application/jsonp", false],
    ],
    [
      "limit_parameter",
      "Validate a page size",
      "Given a query dictionary, default a missing limit to 20. For a string of 1–6 ASCII digits return the integer capped at 100, or null for zero. All other inputs return null.",
      "v = x.get('limit', '20')\nif not isinstance(v, str) or not (1 <= len(v) <= 6 and v.isascii() and v.isdigit()):\n    return None\nreturn min(100, int(v)) or None",
      "Check the textual format before conversion so signs and spaces cannot change the contract.",
      [{}, 20],
      [{ limit: "105" }, 100],
      [{ limit: "0" }, null],
      [{ limit: "02" }, 2],
      [{ limit: "-1" }, null],
    ],
    [
      "query_values",
      "Preserve repeated filters",
      "Given a raw query string without ?, return all decoded tag values in encounter order. Preserve blank values and decode plus signs as spaces.",
      "from urllib.parse import parse_qs\nreturn parse_qs(x, keep_blank_values=True).get('tag', [])",
      "A list-valued parser preserves duplicate keys and correctly decodes escaped delimiters.",
      ["tag=a+b&tag=c%26d", ["a b", "c&d"]],
      ["tag=&q=x", [""]],
      ["page=2", []],
    ],
    [
      "route_segment",
      "Encode one path segment",
      "Given a user-visible team name, return /teams/ followed by the percent-encoded name as one segment. Encode internal slashes and spaces using %2F and %20.",
      "from urllib.parse import quote\nreturn '/teams/' + quote(x, safe='')",
      "A slash inside a name is data. The default safe set would turn it into a path separator.",
      ["UI team", "/teams/UI%20team"],
      ["a/b", "/teams/a%2Fb"],
      ["A+B", "/teams/A%2BB"],
    ],
    [
      "validation_keys",
      "Find missing fields",
      "Given [required field names, request dictionary], return missing or null field names in required order. Accept zero, false and empty text.",
      "keys, data = x\nreturn [key for key in keys if data.get(key) is None]",
      "An explicit None check distinguishes absence from a valid falsy value.",
      [[["id", "paid"], { id: 0, paid: false }], []],
      [
        [["b", "a"], { a: null }],
        ["b", "a"],
      ],
      [[["title"], { title: "" }], []],
    ],
    [
      "conditional_read",
      "Check a cached response",
      "Given [current ETag, If-None-Match value or null], return 304 for the same tag or wildcard *, otherwise 200. Assume the resource exists and tags are strong single values.",
      "tag, condition = x\nreturn 304 if condition in (tag, '*') else 200",
      "A matching validator lets a client reuse its cached body.",
      [["v2", "v2"], 304],
      [["v2", null], 200],
      [["v2", "*"], 304],
      [["v2", "v1"], 200],
    ],
    [
      "safe_retry",
      "Apply a retry policy",
      "Given [uppercase method, status, has idempotency key], return true only for 502, 503 or 504 when the method is GET or PUT, or POST with a key.",
      "method, status, keyed = x\nallowed = method in ('GET', 'PUT') or (method == 'POST' and keyed)\nreturn allowed and status in (502, 503, 504)",
      "Require both a transient failure and a repeatable operation under the service policy.",
      [["POST", 503, false], false],
      [["POST", 503, true], true],
      [["PUT", 504, false], true],
      [["GET", 400, true], false],
    ],
    [
      "response_payload",
      "Suppress forbidden bodies",
      "Given [uppercase method, final status, body text], return empty text for HEAD, 204, 205 or 304. Otherwise preserve the body, including errors. Methods are GET, POST or HEAD.",
      "method, status, body = x\nreturn '' if method == 'HEAD' or status in (204, 205, 304) else body",
      "Check both request method and status before forwarding content.",
      [["HEAD", 200, "x"], ""],
      [["GET", 304, "x"], ""],
      [["POST", 400, "invalid"], "invalid"],
      [["GET", 200, "ok"], "ok"],
    ],
    [
      "fresh_seconds",
      "Measure cache freshness",
      "Given [max age, age when received, elapsed seconds], all nonnegative integers, return remaining fresh seconds, never below zero.",
      "ttl, age, elapsed = x\nreturn max(0, ttl - age - elapsed)",
      "Account for time spent in upstream caches as well as time since receipt.",
      [[60, 15, 7], 38],
      [[30, 20, 25], 0],
      [[30, 0, 0], 30],
    ],
  ]),
  ...practiceSet("api", "Hard", [
    [
      "batch_lookup",
      "Reconstruct a batch response",
      "Given [requested integer IDs, unordered [id, title] rows], return titles in request order. Preserve duplicate requests and use null for missing IDs. Last row wins for duplicate results.",
      "ids, rows = x\nindex = dict(rows)\nreturn [index.get(i) for i in ids]",
      "Build one lookup table, then iterate requests so response arrival order does not affect output.",
      [
        [
          [2, 1, 2, 4],
          [
            [1, "a"],
            [2, "b"],
          ],
        ],
        ["b", "a", "b", null],
      ],
      [
        [
          [1],
          [
            [1, "v1"],
            [1, "v2"],
          ],
        ],
        ["v2"],
      ],
      [[[], [[2, "z"]]], []],
    ],
    [
      "cursor_window",
      "Build a keyset page",
      "Given [unsorted unique positive IDs, last seen ID or null, positive size], return [ascending page IDs strictly after the cursor, next cursor]. Use the last returned ID as next cursor only if another item exists, else null.",
      "ids, after, size = x\nremaining = sorted(i for i in ids if after is None or i > after)\npage = remaining[:size]\nreturn [page, page[-1] if len(remaining)>size else None]",
      "A full page alone cannot prove there is another row. Look for a record beyond its end.",
      [
        [[4, 2, 1, 3], 1, 2],
        [[2, 3], 3],
      ],
      [
        [[2, 1], null, 2],
        [[1, 2], null],
      ],
      [
        [[1], 4, 1],
        [[], null],
      ],
    ],
    [
      "patch_profile",
      "Apply a partial profile update",
      "Given [original object, patch object], only name and city are writable. Ignore other keys. Null removes a field, a missing key preserves it. Return all final [key, value] rows sorted by key.",
      "original, patch = x\nout = original.copy()\nfor k in ('name','city'):\n    if k in patch:\n        if patch[k] is None: out.pop(k, None)\n        else: out[k] = patch[k]\nreturn [[k,out[k]] for k in sorted(out)]",
      "An allowlist prevents changes to server-managed fields. Missing fields and explicit deletions have different meanings.",
      [
        [
          { name: "A", id: 1 },
          { name: null, id: 2 },
        ],
        [["id", 1]],
      ],
      [
        [{ city: "A" }, { name: "", city: "B" }],
        [
          ["city", "B"],
          ["name", ""],
        ],
      ],
      [[{}, { city: null }], []],
    ],
    [
      "parse_batch",
      "Decode newline JSON",
      "Given newline-delimited JSON text, ignore blank lines. Return [positive integer IDs in order, invalid line numbers]. Require an object with a positive integer id, rejecting booleans. Count lines from 1 including blanks.",
      "import json\nids, bad = [], []\nfor i, line in enumerate(x.splitlines(),1):\n    if not line.strip(): continue\n    try:\n        row = json.loads(line)\n        n = row.get('id') if isinstance(row, dict) else None\n        if type(n) is not int or n < 1: raise ValueError()\n        ids.append(n)\n    except ValueError: bad.append(i)\nreturn [ids,bad]",
      "Parse lines independently. Python treats booleans as integer subclasses, so use an exact type check.",
      ['{"id":2}\n\nbroken\n{"id":1}', [[2, 1], [3]]],
      ['{"id":true}\n[]\n{"id":0}', [[], [1, 2, 3]]],
      [" \n", [[], []]],
    ],
    [
      "header_index",
      "Combine repeatable headers",
      "Given [name, value] rows for comma-combinable headers, lowercase each name, trim values and combine repeats using comma then space. Return [name, combined value] rows ordered by first appearance.",
      "groups = {}\nfor k,v in x:\n    groups.setdefault(k.lower(),[]).append(v.strip())\nreturn [[k,', '.join(v)] for k,v in groups.items()]",
      "Dictionary insertion order preserves first appearance. Combine only fields the contract declares list-valued.",
      [
        [
          ["X-B", " a "],
          ["A", "c"],
          ["x-b", "d"],
        ],
        [
          ["x-b", "a, d"],
          ["a", "c"],
        ],
      ],
      [[], []],
      [[["Accept", " x "]], [["accept", "x"]]],
    ],
    [
      "retry_delays",
      "Schedule exponential backoff",
      "Given [initial delay, maximum delay, total budget, statuses], simulate one call per status until a non-503 response. Before retrying, wait the initial delay then double each subsequent delay, capped by maximum. Stop before exceeding budget or running out of calls. Return the list of actual waits.",
      "delay, cap, budget, statuses = x\nwaits=[]\nfor status in statuses[:-1]:\n    delay=min(delay,cap)\n    if status!=503 or delay>budget: break\n    waits.append(delay)\n    budget-=delay\n    delay*=2\nreturn waits",
      "Schedule a delay only when there is another attempt to make, then account for the exact capped wait.",
      [
        [1, 3, 6, [503, 503, 503, 200]],
        [1, 2, 3],
      ],
      [[2, 8, 4, [503, 503, 200]], [2]],
      [[1, 8, 10, [200, 503]], []],
      [[2, 8, 9, [503]], []],
    ],
    [
      "follow_redirects",
      "Resolve a redirect chain",
      "Given [start path, unique [path, destination] rows, nonnegative hop limit], follow links until a path has no redirect. Return that path, Loop on a revisited path, or Limit when another hop would exceed the limit. Check for loops first.",
      "path, rows, limit=x\nlinks=dict(rows)\nseen=set()\nwhile path in links:\n    if path in seen:return 'Loop'\n    if len(seen)>=limit:return 'Limit'\n    seen.add(path)\n    path=links[path]\nreturn path",
      "Track visited paths independently of the remaining hop allowance.",
      [
        [
          "/a",
          [
            ["/a", "/b"],
            ["/b", "/c"],
          ],
          2,
        ],
        "/c",
      ],
      [["/a", [["/a", "/a"]], 1], "Loop"],
      [["/a", [["/a", "/b"]], 0], "Limit"],
    ],
    [
      "latency_report",
      "Report endpoint latency",
      "Given [endpoint, integer milliseconds] rows, return [endpoint, request count, p95] for each endpoint in alphabetical order. Use nearest rank, the element at one-based rank ceil(0.95 × count) in sorted latencies.",
      "groups={}\nfor key,ms in x: groups.setdefault(key,[]).append(ms)\nreturn [[k,len(v),sorted(v)[(95*len(v)-1)//100]] for k,v in sorted(groups.items())]",
      "Compute the rank within each endpoint. Convert the one-based ceiling to a zero-based index.",
      [
        [
          ["b", 7],
          ["a", 2],
          ["b", 3],
        ],
        [
          ["a", 1, 2],
          ["b", 2, 7],
        ],
      ],
      [[], []],
      [
        [
          ["r", 20],
          ["r", 19],
          ["r", 18],
          ["r", 17],
          ["r", 16],
          ["r", 15],
          ["r", 14],
          ["r", 13],
          ["r", 12],
          ["r", 11],
          ["r", 10],
          ["r", 9],
          ["r", 8],
          ["r", 7],
          ["r", 6],
          ["r", 5],
          ["r", 4],
          ["r", 3],
          ["r", 2],
          ["r", 1],
        ],
        [["r", 20, 19]],
      ],
    ],
    [
      "quota_fixed",
      "Limit a fixed request window",
      "Given [positive window seconds, quota per client, [integer second, client] rows in chronological order], return 200 for each accepted request and 429 otherwise. Windows begin at multiples of the window size, including zero.",
      "width, quota, events=x\ncounts={}\nout=[]\nfor t,c in events:\n    key=(t//width,c)\n    counts[key]=counts.get(key,0)+1\n    out.append(200 if counts[key]<=quota else 429)\nreturn out",
      "Bucket by client and window together to keep quotas independent at boundaries.",
      [
        [
          10,
          1,
          [
            [9, "a"],
            [9, "a"],
            [10, "a"],
          ],
        ],
        [200, 429, 200],
      ],
      [
        [
          3,
          1,
          [
            [0, "a"],
            [0, "b"],
            [1, "a"],
          ],
        ],
        [200, 200, 429],
      ],
      [[4, 0, [[2, "x"]]], [429]],
    ],
  ]),
  ...practiceSet("api", "Extreme", [
    [
      "sliding_quota",
      "Enforce a sliding window",
      "Given [window seconds, positive limit, ordered [time, client] requests], allow at most limit accepted requests per client in (time − window, time]. Return one number per request, zero if accepted or seconds until its oldest blocking request expires. Rejections consume nothing.",
      "from collections import deque\nwidth,limit,events=x\nlogs={}\nout=[]\nfor t,k in events:\n    q=logs.setdefault(k,deque())\n    while q and q[0]<=t-width:q.popleft()\n    if len(q)>=limit:out.append(q[0]+width-t)\n    else:\n        q.append(t)\n        out.append(0)\nreturn out",
      "Expire old accepted timestamps before checking capacity. Recording denied calls would extend the wait.",
      [
        [
          5,
          2,
          [
            [0, "a"],
            [1, "a"],
            [2, "a"],
            [5, "a"],
            [5, "a"],
          ],
        ],
        [0, 0, 3, 0, 1],
      ],
      [
        [
          3,
          1,
          [
            [0, "a"],
            [0, "b"],
            [1, "a"],
            [3, "a"],
          ],
        ],
        [0, 0, 2, 0],
      ],
      [[2, 1, []], []],
    ],
    [
      "token_pool",
      "Refill a request budget",
      "Given [capacity, tokens per second, ordered [second, cost] requests], start full at second zero. Refill to capacity before each request, deduct cost only when affordable. Return [Boolean accepted, remaining tokens] for each request.",
      "cap,rate,rows=x\nbalance=cap\nlast=0\nout=[]\nfor t,c in rows:\n    balance=min(cap,balance+(t-last)*rate)\n    last=t\n    ok=balance>=c\n    if ok: balance-=c\n    out.append([ok,balance])\nreturn out",
      "Update the clock even when a call is denied so elapsed seconds are never credited twice.",
      [
        [
          4,
          1,
          [
            [0, 3],
            [1, 3],
            [2, 3],
          ],
        ],
        [
          [true, 1],
          [false, 2],
          [true, 0],
        ],
      ],
      [
        [
          3,
          2,
          [
            [0, 4],
            [8, 2],
            [8, 2],
          ],
        ],
        [
          [false, 3],
          [true, 1],
          [false, 1],
        ],
      ],
      [[1, 0, []], []],
    ],
    [
      "breaker_trace",
      "Open a circuit breaker",
      "Given [positive failure threshold, positive cooldown, ordered [time,status] attempts], emit 0 for blocked attempts and the status otherwise. Consecutive 5xx responses open the circuit for cooldown seconds. The first allowed probe at or after expiry immediately reopens on 5xx or resets on any other status.",
      "limit,delay,rows=x\nfails=until=0\nout=[]\nfor t,s in rows:\n    if t<until:out.append(0);continue\n    out.append(s)\n    fails=fails+1 if s>=500 else 0\n    if fails>=limit:until=t+delay\nreturn out",
      "Blocked attempts do not change the failure count. Keep it at threshold until a successful probe resets it.",
      [
        [
          2,
          4,
          [
            [0, 500],
            [1, 503],
            [2, 200],
            [5, 500],
            [6, 200],
            [9, 200],
          ],
        ],
        [500, 503, 0, 500, 0, 200],
      ],
      [
        [
          2,
          2,
          [
            [0, 500],
            [1, 400],
            [1, 501],
            [2, 200],
          ],
        ],
        [500, 400, 501, 200],
      ],
      [
        [
          1,
          3,
          [
            [0, 500],
            [0, 200],
            [3, 200],
          ],
        ],
        [500, 0, 200],
      ],
    ],
    [
      "ttl_responses",
      "Expire cached payloads",
      "Given [TTL seconds, ordered [time,key,origin value] requests], return [response values, origin call count]. Use cached values only before expiry. A hit never refreshes expiry. Cache null values too.",
      "ttl,rows=x\ncache={}\nout=[]\ncalls=0\nfor t,key,v in rows:\n    if key not in cache or cache[key][0]<=t:\n        cache[key]=(t+ttl,v)\n        calls+=1\n    out.append(cache[key][1])\nreturn [out,calls]",
      "Use an explicit expiration timestamp and key presence so even a null response can be reused.",
      [
        [
          4,
          [
            [0, "a", 1],
            [2, "a", 2],
            [4, "a", 3],
          ],
        ],
        [[1, 1, 3], 2],
      ],
      [
        [
          3,
          [
            [0, "a", null],
            [1, "b", 7],
            [1, "a", 8],
          ],
        ],
        [[null, 7, null], 2],
      ],
      [
        [
          0,
          [
            [1, "a", 1],
            [1, "a", 2],
          ],
        ],
        [[1, 2], 2],
      ],
    ],
    [
      "conditional_writes",
      "Resolve concurrent edits",
      "Given [initial revision, text, [expected revision,new text] edits], reject stale edits with 412. Return 204 for matching revisions, incrementing the revision only when the text actually changes. Return [statuses, final revision, final text].",
      "rev,value,rows=x\nout=[]\nfor expected,new in rows:\n    if expected!=rev:out.append(412);continue\n    out.append(204)\n    if value!=new:rev+=1;value=new\nreturn [out,rev,value]",
      "Check revisions before comparing content. A stale client cannot claim a successful no-op.",
      [
        [
          1,
          "A",
          [
            [1, "B"],
            [1, "C"],
            [2, "D"],
          ],
        ],
        [[204, 412, 204], 3, "D"],
      ],
      [
        [
          4,
          "Q",
          [
            [3, "Q"],
            [4, "Q"],
          ],
        ],
        [[412, 204], 4, "Q"],
      ],
      [
        [3, "", []],
        [[], 3, ""],
      ],
    ],
    [
      "byte_ranges",
      "Serve one byte range",
      "Given [positive file size, Range string], support bytes=start-end, bytes=start- and bytes=-suffix using decimal integers or an empty endpoint. Clip to EOF. Return [206,first,last,length] inclusive or [416] for an empty, reversed, zero-length or unsatisfiable range. Inputs follow this syntax.",
      "n,h=x\na,b=h[6:].split('-')\nif not a and not b:return [416]\nstart=int(a) if a else max(0,n-int(b))\nend=min(n-1,int(b)) if a and b else n-1\nif start>end:return [416]\nreturn [206,start,end,end-start+1]",
      "Interpret a missing start as a suffix length, then validate the inclusive endpoints after clipping.",
      [
        [8, "bytes=4-10"],
        [206, 4, 7, 4],
      ],
      [
        [5, "bytes=-3"],
        [206, 2, 4, 3],
      ],
      [[3, "bytes=3-"], [416]],
      [[6, "bytes=-0"], [416]],
      [
        [6, "bytes=1-"],
        [206, 1, 5, 5],
      ],
    ],
    [
      "async_slots",
      "Schedule server capacity",
      "Given [positive worker count, ordered [arrival time, duration] jobs], assign each job to the earliest available worker, ties by zero-based worker ID. Workers start available at zero. Return [worker ID,start,finish] for every job.",
      "import heapq\nn,rows=x\nheap=[(0,i) for i in range(n)]\nout=[]\nfor t,d in rows:\n    free,i=heapq.heappop(heap)\n    start=max(t,free)\n    heapq.heappush(heap,(start+d,i))\n    out.append([i,start,start+d])\nreturn out",
      "A heap of availability and ID resolves ties deterministically. A job cannot start before arrival.",
      [
        [
          2,
          [
            [0, 4],
            [0, 2],
            [1, 3],
          ],
        ],
        [
          [0, 0, 4],
          [1, 0, 2],
          [1, 2, 5],
        ],
      ],
      [
        [
          1,
          [
            [2, 3],
            [9, 1],
          ],
        ],
        [
          [0, 2, 5],
          [0, 9, 10],
        ],
      ],
      [
        [
          2,
          [
            [0, 1],
            [0, 1],
            [2, 2],
          ],
        ],
        [
          [0, 0, 1],
          [1, 0, 1],
          [0, 2, 4],
        ],
      ],
    ],
    [
      "pending_polls",
      "Poll an asynchronous job",
      "Given [deadline in seconds, [status, delay to next poll] replies], start at zero. On 202 wait the positive delay, otherwise finish with that status. Never poll after deadline, allow equality. Return [number of calls, last call time, final status], using 0 for final status if unfinished. Empty input returns [0,0,0].",
      "deadline,rows=x\ncount=t=last=0\nfor status,delay in rows:\n    if t>deadline:break\n    count+=1\n    last=t\n    if status!=202:return [count,last,status]\n    t+=delay\nreturn [count,last,0]",
      "Track last actual call time separately from the next scheduled poll to avoid counting an expired request.",
      [
        [
          3,
          [
            [202, 3],
            [200, 0],
          ],
        ],
        [2, 3, 200],
      ],
      [
        [
          3,
          [
            [202, 2],
            [202, 2],
            [200, 0],
          ],
        ],
        [2, 2, 0],
      ],
      [
        [0, []],
        [0, 0, 0],
      ],
      [
        [
          1,
          [
            [400, 0],
            [200, 0],
          ],
        ],
        [1, 0, 400],
      ],
    ],
    [
      "coalesce_reads",
      "Share in-flight reads",
      "Given ordered [arrival second,key,positive duration] reads, start a new origin operation only if no operation for that key is still running. A read arriving exactly at finish starts fresh. Return [origin count, finish times in request order].",
      "ends={}\nout=[]\ncalls=0\nfor t,k,d in x:\n    if k not in ends or ends[k]<=t:\n        ends[k]=t+d\n        calls+=1\n    out.append(ends[k])\nreturn [calls,out]",
      "A coalesced read inherits the existing finish time instead of scheduling a second operation.",
      [
        [
          [0, "x", 3],
          [1, "x", 8],
          [3, "x", 1],
        ],
        [2, [3, 3, 4]],
      ],
      [
        [
          [1, "a", 4],
          [1, "b", 1],
          [2, "a", 1],
        ],
        [2, [5, 2, 5]],
      ],
      [[], [0, []]],
    ],
  ]),
  ...practiceSet("api", "Nightmare", [
    [
      "atomic_inventory",
      "Commit an order batch",
      "Given [initial product quantities by zero-based ID, batches of [ID, positive quantity] lines], process each batch atomically. Combine duplicate lines. Reject unknown IDs or insufficient stock without changing any quantity. Return [list of accepted booleans, final quantities]. Empty batches succeed.",
      "stock,batches=x\nstock=stock.copy()\nout=[]\nfor batch in batches:\n    trial=stock.copy()\n    for i,n in batch:\n        if not 0<=i<len(stock) or trial[i]<n:break\n        trial[i]-=n\n    else:\n        stock=trial\n        out.append(True)\n        continue\n    out.append(False)\nreturn [out,stock]",
      "Apply each line to a trial snapshot. Commit only when every line succeeds, including repeated products.",
      [
        [
          [3, 1],
          [
            [
              [0, 2],
              [0, 2],
            ],
            [[0, 3]],
          ],
        ],
        [
          [false, true],
          [0, 1],
        ],
      ],
      [
        [
          [2],
          [
            [
              [0, 1],
              [-1, 1],
            ],
            [],
            [[1, 1]],
          ],
        ],
        [[false, true, false], [2]],
      ],
      [
        [[], []],
        [[], []],
      ],
    ],
    [
      "stream_reorder",
      "Reassemble event delivery",
      "Given [first expected integer sequence, out-of-order [sequence,payload] deliveries], ignore delivered or buffered duplicates, retaining the first payload. After each delivery flush all contiguous buffered events from the next expected sequence. Return [payload lists flushed per delivery, next expected sequence, sorted pending sequence numbers].",
      "n,rows=x\npending={}\nout=[]\nfor k,v in rows:\n    if k>=n:pending.setdefault(k,v)\n    group=[]\n    while n in pending:\n        group.append(pending.pop(n))\n        n+=1\n    out.append(group)\nreturn [out,n,sorted(pending)]",
      "A high sequence number cannot advance past a gap. A single missing event can unlock several buffered entries.",
      [
        [
          1,
          [
            [2, "B"],
            [2, "X"],
            [1, "A"],
            [4, "D"],
          ],
        ],
        [[[], [], ["A", "B"], []], 3, [4]],
      ],
      [
        [
          3,
          [
            [2, 0],
            [3, 1],
            [3, 2],
          ],
        ],
        [[[], [1], []], 4, []],
      ],
      [
        [0, []],
        [[], 0, []],
      ],
    ],
    [
      "gateway_fallback",
      "Fail over between regions",
      "Given [total millisecond budget, regions of [delay,status] attempts], try regions in order. On 503 retry once in that region if available, then fail over. On 502 switch regions immediately. Any other status ends the operation. Stop globally before exceeding budget. Return [zero-based region indices called, elapsed milliseconds, terminal status or 0 if unfinished].",
      "budget,regions=x\nelapsed=0\nlog=[]\nfor i,attempts in enumerate(regions):\n    for ms,s in attempts[:2]:\n        if elapsed+ms>budget:return [log,elapsed,0]\n        log.append(i)\n        elapsed+=ms\n        if s==502:break\n        if s!=503:return [log,elapsed,s]\nreturn [log,elapsed,0]",
      "Keep one budget across every region. Distinguish leaving the inner retry loop from ending the request.",
      [
        [
          10,
          [
            [
              [1, 503],
              [2, 503],
              [1, 200],
            ],
            [[7, 201]],
          ],
        ],
        [[0, 0, 1], 10, 201],
      ],
      [
        [
          5,
          [
            [
              [1, 502],
              [1, 200],
            ],
            [[5, 200]],
          ],
        ],
        [[0], 1, 0],
      ],
      [
        [
          6,
          [
            [],
            [
              [3, 400],
              [2, 201],
            ],
          ],
        ],
        [[1], 3, 400],
      ],
    ],
    [
      "event_snapshots",
      "Resume a consumer checkpoint",
      "Given events [action, ID, delta], apply each add once per ID. A save snapshots both the sum and seen IDs. A crash restores both from the latest save or the initial empty state. Ignore ID and delta on save or crash. Return [current sum, saved sum, sorted current IDs].",
      "total=saved=0\nseen=set()\ncheckpoint=set()\nfor action,i,d in x:\n    if action=='save':saved=total;checkpoint=seen.copy()\n    elif action=='crash':total=saved;seen=checkpoint.copy()\n    elif i not in seen:seen.add(i);total+=d\nreturn [total,saved,sorted(seen)]",
      "Copy the deduplication set on both save and restore. Sharing a mutable set would change the checkpoint after later deliveries.",
      [
        [
          ["add", 1, 4],
          ["save", 0, 0],
          ["add", 2, 5],
          ["crash", 0, 0],
          ["add", 2, 6],
          ["add", 1, 7],
        ],
        [10, 4, [1, 2]],
      ],
      [
        [
          ["add", 1, 3],
          ["crash", 0, 0],
        ],
        [0, 0, []],
      ],
      [
        [
          ["save", 0, 0],
          ["crash", 0, 0],
          ["add", 2, 4],
          ["crash", 0, 0],
        ],
        [0, 0, []],
      ],
    ],
    [
      "snapshot_page",
      "Page a versioned feed",
      "Given [events, snapshot revision, cursor ID, positive page size], each event is [positive ID, revision, title or null for deletion]. Keep the highest revision per ID at or below the snapshot, last input wins ties. Skip deleted items and IDs at or below cursor. Return [ascending [ID,title] page, last ID if more rows remain else null].",
      "rows,rev,after,size=x\nlatest={}\nfor i,r,v in rows:\n    if i>after and r<=rev and (i not in latest or r>=latest[i][0]):latest[i]=(r,v)\nlive=[[i,v] for i,(_,v) in sorted(latest.items()) if v is not None]\nreturn [live[:size],live[size-1][0] if len(live)>size else None]",
      "Resolve each record at the snapshot before removing tombstones. Filtering deleted events first would resurrect obsolete data.",
      [
        [
          [
            [1, 1, "a"],
            [1, 2, null],
            [2, 2, "b"],
            [3, 1, "c"],
          ],
          2,
          0,
          1,
        ],
        [[[2, "b"]], 2],
      ],
      [
        [
          [
            [1, 1, "a"],
            [1, 2, null],
            [2, 1, "b"],
          ],
          1,
          0,
          2,
        ],
        [
          [
            [1, "a"],
            [2, "b"],
          ],
          null,
        ],
      ],
      [
        [
          [
            [1, 1, "x"],
            [2, 2, "b"],
            [2, 2, "c"],
            [2, 1, "d"],
          ],
          2,
          1,
          5,
        ],
        [[[2, "c"]], null],
      ],
    ],
    [
      "cache_evictions",
      "Combine expiry and LRU",
      "Given [positive capacity, chronological [time,key,origin value,TTL] reads], remove entries expiring at or before each time. Hits refresh recency only. Misses cache the supplied value for the positive TTL, evicting the least recently used key if full. Return [values served, evicted keys excluding expirations, final keys oldest first].",
      "from collections import OrderedDict\ncap,rows=x\ncache=OrderedDict()\nserved=[]\nevicted=[]\nfor t,k,v,ttl in rows:\n    for old in list(cache):\n        if cache[old][0]<=t:del cache[old]\n    if k in cache:cache.move_to_end(k)\n    else:\n        if len(cache)==cap:evicted.append(cache.popitem(last=False)[0])\n        cache[k]=(t+ttl,v)\n    served.append(cache[k][1])\nreturn [served,evicted,list(cache)]",
      "Expire stale keys before enforcing capacity. A cache hit updates order without changing the deadline.",
      [
        [
          2,
          [
            [0, "a", 1, 8],
            [1, "b", 2, 8],
            [2, "a", 3, 3],
            [3, "c", 4, 7],
          ],
        ],
        [[1, 2, 1, 4], ["b"], ["a", "c"]],
      ],
      [
        [
          1,
          [
            [0, "x", 1, 2],
            [1, "x", 9, 8],
            [2, "y", 2, 1],
          ],
        ],
        [[1, 1, 2], [], ["y"]],
      ],
      [
        [1, []],
        [[], [], []],
      ],
    ],
    [
      "dual_quota",
      "Coordinate two rate limits",
      "Given [positive window seconds, global limit, per-client limit, ordered [time,client] calls], accept only if both quotas allow another call in (time − window, time]. Return [status, seconds to wait] for each call, using [200,0] for success. On rejection use 429 and the earliest retry satisfying both limits assuming no later traffic. Limits are positive. Rejections consume neither quota.",
      "from collections import deque\nw,g,c,rows=x\nallq=deque()\nclients={}\nout=[]\nfor t,k in rows:\n    local=clients.setdefault(k,deque())\n    delay=0\n    for q,limit in ((allq,g),(local,c)):\n        while q and q[0]<=t-w:q.popleft()\n        if len(q)>=limit:delay=max(delay,q[0]+w-t)\n    if delay:out.append([429,delay])\n    else:\n        allq.append(t);local.append(t);out.append([200,0])\nreturn out",
      "The stricter wait controls admission. Update both queues together only when neither quota blocks the request.",
      [
        [
          5,
          2,
          1,
          [
            [0, "a"],
            [1, "b"],
            [2, "b"],
            [5, "a"],
          ],
        ],
        [
          [200, 0],
          [200, 0],
          [429, 4],
          [200, 0],
        ],
      ],
      [
        [
          2,
          1,
          2,
          [
            [0, "x"],
            [1, "y"],
            [2, "y"],
          ],
        ],
        [
          [200, 0],
          [429, 1],
          [200, 0],
        ],
      ],
      [
        [
          3,
          3,
          1,
          [
            [1, "x"],
            [1, "x"],
            [1, "y"],
          ],
        ],
        [
          [200, 0],
          [429, 3],
          [200, 0],
        ],
      ],
    ],
    [
      "job_leases",
      "Recover abandoned work",
      "Given [positive lease duration, ordered [time,action,worker] events] for one job, return a status per event. A claim succeeds with 201 if unowned or expired, otherwise 409. A finish by the active owner before expiry returns 200 and permanently completes the job. Invalid finishes return 409. After completion every action returns 410. Expiry occurs exactly at claim time plus duration.",
      "duration,rows=x\nowner=None\nuntil=0\ndone=False\nout=[]\nfor t,action,worker in rows:\n    if done:code=410\n    elif action=='claim' and t>=until:\n        owner=worker;until=t+duration;code=201\n    elif action=='finish' and t<until and worker==owner:\n        done=True;code=200\n    else:code=409\n    out.append(code)\nreturn out",
      "Check completion before expiration. A previous worker loses permission to finish once another lease is granted.",
      [
        [
          4,
          [
            [0, "claim", "a"],
            [4, "claim", "b"],
            [5, "finish", "a"],
            [6, "finish", "b"],
            [9, "claim", "a"],
          ],
        ],
        [201, 201, 409, 200, 410],
      ],
      [
        [
          3,
          [
            [1, "claim", "a"],
            [2, "claim", "a"],
            [4, "finish", "a"],
          ],
        ],
        [201, 409, 409],
      ],
      [
        [
          1,
          [
            [0, "finish", "a"],
            [1, "claim", "a"],
            [1, "finish", "a"],
          ],
        ],
        [409, 201, 200],
      ],
    ],
    [
      "ordered_compensation",
      "Undo a failed workflow",
      "Given [ordered [operation ID, success boolean] attempts, IDs whose undo fails], stop at the first failure. Ignore repeated operations already successful, even if a retry says false. On failure try to undo every successful operation in reverse order despite undo failures. Return [distinct successes in original order, undo attempts in order, operations still applied in original order].",
      "steps,failures=x\napplied=[]\nseen=set()\nfor key,ok in steps:\n    if key in seen:continue\n    if not ok:return [applied,applied[::-1],[k for k in applied if k in failures]]\n    applied.append(key);seen.add(key)\nreturn [applied,[],applied]",
      "Use a set for idempotent execution and a list for ordered compensation. Report residual effects separately so they can be repaired.",
      [
        [
          [
            ["a", true],
            ["b", true],
            ["c", false],
          ],
          ["b"],
        ],
        [["a", "b"], ["b", "a"], ["b"]],
      ],
      [
        [
          [
            [1, true],
            [1, false],
            [2, true],
          ],
          [],
        ],
        [[1, 2], [], [1, 2]],
      ],
      [
        [
          [
            [1, false],
            [2, true],
          ],
          [],
        ],
        [[], [], []],
      ],
    ],
  ]),
];
