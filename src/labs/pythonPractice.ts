import { practiceSet } from "./practiceSet";
import type { Lesson } from "./content";

export const pythonPractice: Lesson[] = [
  ...practiceSet("py", "Easy", [
    [
      "full_crates",
      "Pack the harvest",
      "Given a nonnegative integer apple count, return [full crates of 12, loose apples].",
      "return list(divmod(x, 12))",
      "divmod computes the quotient and remainder together.",
      [29, [2, 5]],
      [0, [0, 0]],
      [24, [2, 0]],
    ],
    [
      "handle",
      "Normalize a nickname",
      "Trim surrounding whitespace, remove all leading @ characters, then lowercase the remaining text. Keep internal @ characters.",
      "return x.strip().lstrip('@').lower()",
      "lstrip targets only the beginning, so an embedded @ survives.",
      ["  @@Byte ", "byte"],
      ["A@B", "a@b"],
      ["@@", ""],
    ],
    [
      "file_stem",
      "Name a backup",
      "Given a filename without a directory, strip the last extension including its dot. Preserve a single leading dot on a hidden file. A trailing dot counts as an empty extension.",
      `stem, dot, ext = x.rpartition('.')
return stem if stem else x`,
      "rpartition splits at the last dot. No prefix means the dot is absent or begins a hidden name.",
      ["log.tar.gz", "log.tar"],
      [".env", ".env"],
      ["notes", "notes"],
      ["a.", "a"],
    ],
    [
      "locker_code",
      "Format a locker code",
      "Given [letter, number], where the number is from 0 to 999, return the uppercase letter, a hyphen and three decimal digits padded with zeroes.",
      `letter, n = x
return f"{letter.upper()}-{n:03d}"`,
      "A width of three and a zero fill preserve all digits and pad short codes.",
      [["g", 4], "G-004"],
      [["X", 0], "X-000"],
      [["b", 719], "B-719"],
    ],
    [
      "sensor_span",
      "Measure temperature swing",
      "For a list of integer readings return the largest minus the smallest. Return None if there are no readings.",
      "return max(x) - min(x) if x else None",
      "An empty sample has no extrema. Test for it before calling max.",
      [[3, -1, 2], 4],
      [[7], 0],
      [[], null],
    ],
    [
      "restock",
      "Refill a shelf",
      "Given [current count, target count] return the number of items to order. Never return a negative order.",
      "return max(0, x[1] - x[0])",
      "Clamp the shortfall at zero when inventory already meets the target.",
      [[2, 8], 6],
      [[9, 4], 0],
      [[0, 0], 0],
    ],
    [
      "lane_samples",
      "Sample alternate stations",
      "Return readings from the even zero-based positions of a list, in input order.",
      "return x[::2]",
      "A slice step of two takes the first item and skips every second one.",
      [
        [9, 1, 8, 2, 7],
        [9, 8, 7],
      ],
      [[], []],
      [[5, 6], [5]],
    ],
    [
      "entry_pass",
      "Check a visitor pass",
      "Given [age, has_adult, has_ticket] return a boolean. Everyone needs a ticket and visitors under 12 must have an adult.",
      `age, adult, ticket = x
return ticket and (age >= 12 or adult)`,
      "Parentheses apply the ticket requirement to both age and supervision paths.",
      [[12, false, true], true],
      [[11, false, true], false],
      [[8, true, true], true],
      [[31, true, false], false],
    ],
    [
      "word_sizes",
      "Measure a headline",
      "Split the input text on whitespace and return the character count of each word in order. Punctuation counts.",
      "return [len(word) for word in x.split()]",
      "split without a separator collapses runs of whitespace and removes empty fields.",
      ["Hi  Byte!", [2, 5]],
      ["", []],
      ["  a\tb ccc ", [1, 1, 3]],
    ],
  ]),
  ...practiceSet("py", "Medium", [
    [
      "stable_union",
      "Combine guest lists",
      "Given two lists of case-sensitive names, return each distinct name once in the order first seen across both lists.",
      "return list(dict.fromkeys(x[0] + x[1]))",
      "Dictionary keys preserve insertion order and repeated keys keep their first position.",
      [
        [
          ["A", "B"],
          ["B", "C"],
        ],
        ["A", "B", "C"],
      ],
      [[[], []], []],
      [
        [["a", "a"], ["A"]],
        ["a", "A"],
      ],
    ],
    [
      "round_robin",
      "Deal numbered cards",
      "Given [cards, player_count], where cards is a list and player_count is positive, deal one card at a time in player order. Return each player’s hand, including empty hands.",
      `cards, n = x
return [cards[i::n] for i in range(n)]`,
      "Every player receives cards spaced exactly n positions apart.",
      [
        [[1, 2, 3, 4, 5], 2],
        [
          [1, 3, 5],
          [2, 4],
        ],
      ],
      [
        [[], 2],
        [[], []],
      ],
      [
        [[7], 3],
        [[7], [], []],
      ],
    ],
    [
      "longest_word",
      "Select a headline keyword",
      "Return the first longest whitespace-separated word containing only letters. Ignore invalid words completely. Return empty text if none qualify.",
      "return max((w for w in x.split() if w.isalpha()), key=len, default='')",
      "max keeps the first equal maximum. Filtering first prevents punctuation from winning.",
      ["one four five", "four"],
      ["new! hi 12345", "hi"],
      ["12 -", ""],
    ],
    [
      "safe_average",
      "Average noisy readings",
      "Given strings that are decimal integers or invalid readings, ignore strings rejected by Python int. Return the floor of the average of the valid integers or None if none qualify.",
      `values = []
for text in x:
    try:
        values.append(int(text))
    except ValueError:
        continue
return sum(values) // len(values) if values else None`,
      "Catch the conversion error only and divide by the valid count. Floor division rounds toward negative infinity.",
      [["4", "bad", "9"], 6],
      [["", "x"], null],
      [["-2", "-1"], -2],
    ],
    [
      "calendar_slot",
      "Advance a clock",
      "Given [hour, minute, extra_minutes] in 24-hour time, return [days advanced, hour, minute] after a nonnegative duration.",
      `h, m, extra = x
days, minutes = divmod(60*h + m + extra, 1440)
return [days, minutes // 60, minutes % 60]`,
      "Convert everything to minutes and remove full days before converting the rest back to hours.",
      [
        [23, 59, 2],
        [1, 0, 1],
      ],
      [
        [2, 5, 0],
        [0, 2, 5],
      ],
      [
        [4, 0, 2940],
        [2, 5, 0],
      ],
    ],
    [
      "cancel_pairs",
      "Cancel neighboring duplicates",
      "Read characters left to right. Whenever two equal characters touch, remove both. Keep applying this rule and return the remaining string.",
      `stack = []
for c in x:
    if stack and stack[-1] == c:
        stack.pop()
    else:
        stack.append(c)
return ''.join(stack)`,
      "A stack exposes the new neighbor after every cancellation.",
      ["abbaca", "ca"],
      ["abba", ""],
      ["abc", "abc"],
    ],
    [
      "rank_sellers",
      "Order sales totals",
      "Given [seller name, signed amount] rows, sum amounts by seller. Return [name, total] rows by descending total, then ascending name.",
      `totals = {}
for key, n in x:
    totals[key] = totals.get(key, 0) + n
return [[k, totals[k]] for k in sorted(totals, key=lambda k: (-totals[k], k))]`,
      "Accumulate before sorting. Negate only the numeric key to leave names ascending.",
      [
        [
          ["B", 2],
          ["A", 1],
          ["A", 1],
        ],
        [
          ["A", 2],
          ["B", 2],
        ],
      ],
      [[], []],
      [
        [
          ["A", -2],
          ["Z", 0],
        ],
        [
          ["Z", 0],
          ["A", -2],
        ],
      ],
    ],
    [
      "mirror_grid",
      "Rotate a display",
      "Rotate a rectangular matrix clockwise by 90 degrees. Return a list of rows. An empty matrix gives an empty list.",
      "return [list(row) for row in zip(*x[::-1])]",
      "Reverse the row order before transposing so the leftmost column becomes the first output row.",
      [
        [
          [1, 2, 3],
          [4, 5, 6],
        ],
        [
          [4, 1],
          [5, 2],
          [6, 3],
        ],
      ],
      [[[1], [2]], [[2, 1]]],
      [[], []],
    ],
    [
      "interval_gaps",
      "Summarize missing numbers",
      "Given sorted distinct integers, return inclusive [first, last] ranges of missing integers strictly between consecutive entries, in order.",
      "return [[a+1,b-1] for a,b in zip(x,x[1:]) if b-a>1]",
      "Pair the list with its one-position shift and exclude the two endpoints from each gap.",
      [
        [1, 3, 4, 8],
        [
          [2, 2],
          [5, 7],
        ],
      ],
      [[-3, 0], [[-2, -1]]],
      [[4], []],
    ],
  ]),
  ...practiceSet("py", "Hard", [
    [
      "first_pair",
      "Find a matching purchase",
      "Given [integer prices, target], return zero-based indices [i,j] with i < j whose prices sum to target. Minimize j first, then i. Return [] if absent.",
      `prices, target = x
seen = {}
for j, price in enumerate(prices):
    if target-price in seen:
        return [seen[target-price], j]
    seen.setdefault(price, j)
return []`,
      "Checking before insertion prevents reusing an item. setdefault preserves the earliest duplicate index.",
      [
        [[1, 1, 3, 2], 4],
        [0, 2],
      ],
      [
        [[3, 3], 6],
        [0, 1],
      ],
      [[[4], 8], []],
      [
        [[0, 2, 3, 5], 5],
        [1, 2],
      ],
    ],
    [
      "balanced_symbols",
      "Inspect source delimiters",
      "Return the zero-based index of the first unexpected or mismatched closing delimiter among (), [] and {}. If any openings remain at the end, return the earliest unmatched opening index. Otherwise return -1. Ignore all other characters.",
      `stack = []
pairs = {')':'(',']':'[','}':'{'}
for i, c in enumerate(x):
    if c in '([{':
        stack.append((c,i))
    elif c in pairs and (not stack or stack.pop()[0] != pairs[c]):
        return i
return stack[0][1] if stack else -1`,
      "Store each opener and its location. Compare closers to the newest opener, but report the oldest leftover.",
      ["a([)]", 3],
      ["(b[c]", 0],
      ["x{}[]", -1],
      ["]", 0],
    ],
    [
      "coin_min",
      "Make exact change",
      "Given [positive coin denominations, amount from 0 through 300], return the fewest coins needed with unlimited copies. Return -1 if impossible.",
      `coins, amount = x
dp = [0]+[amount+1]*amount
for v in range(1,amount+1):
    for c in coins:
        if c <= v:
            dp[v]=min(dp[v],1+dp[v-c])
return dp[-1] if dp[-1]<=amount else -1`,
      "Try every possible last coin. A sentinel above the amount distinguishes unreachable totals.",
      [[[1, 3, 4], 6], 2],
      [[[2], 7], -1],
      [[[], 0], 0],
    ],
    [
      "island_sizes",
      "Map garden patches",
      "Given rectangular strings of 0 and 1, return the sizes of all connected patches of 1 cells in descending order. Only horizontal and vertical neighbors count.",
      `cells = {(r,c) for r,row in enumerate(x) for c,v in enumerate(row) if v=='1'}
sizes=[]
while cells:
    todo=[cells.pop()]
    n=0
    while todo:
        r,c=todo.pop()
        n+=1
        for p in [(r+1,c),(r-1,c),(r,c+1),(r,c-1)]:
            if p in cells:
                cells.remove(p)
                todo.append(p)
    sizes.append(n)
return sorted(sizes,reverse=True)`,
      "Remove each cell as soon as it joins a frontier so it contributes to exactly one patch.",
      [
        ["110", "100", "001"],
        [3, 1],
      ],
      [
        ["10", "01"],
        [1, 1],
      ],
      [["00"], []],
    ],
    [
      "longest_signal",
      "Scan a unique signal",
      "Return the longest substring with no repeated characters. Prefer the earliest start on ties. Matching is case sensitive.",
      `last={}
left=0
best=''
for i,c in enumerate(x):
    left=max(left,last.get(c,-1)+1)
    last[c]=i
    if i-left+1>len(best):
        best=x[left:i+1]
return best`,
      "Advance the left edge past a duplicate only if it falls inside the current window.",
      ["abba", "ab"],
      ["pwwkew", "wke"],
      ["", ""],
      ["aAa", "aA"],
    ],
    [
      "peak_rooms",
      "Allocate meeting rooms",
      "Given unsorted [start,end] intervals with start < end, return the minimum number of rooms. A room is reusable exactly when a meeting ends.",
      `events=[]
for a,b in x:
    events.extend([(a,1),(b,-1)])
peak=now=0
for time,delta in sorted(events):
    now+=delta
    peak=max(peak,now)
return peak`,
      "Sorting events by time and then delta processes departures before arrivals at the same instant.",
      [
        [
          [4, 6],
          [1, 3],
          [2, 4],
        ],
        2,
      ],
      [
        [
          [1, 2],
          [2, 3],
        ],
        1,
      ],
      [[], 0],
      [
        [
          [1, 7],
          [1, 5],
          [2, 3],
        ],
        3,
      ],
    ],
    [
      "decode_runs",
      "Expand encoded text",
      "Decode a sequence of blocks consisting of a positive decimal count followed by one lowercase ASCII letter. Return None for malformed input, leading zeroes or an output longer than 100. Empty input decodes to empty text. Input length is at most 200.",
      `digits=''
out=''
for c in x:
    if '0'<=c<='9':
        digits+=c
    elif 'a'<=c<='z' and digits and digits[0]!='0':
        n=int(digits)
        if len(out)+n>100:
            return None
        out+=c*n
        digits=''
    else:
        return None
return None if digits else out`,
      "Buffer digits until a letter completes a block. Check the size before expanding and reject leftover digits.",
      ["2a3b", "aabbb"],
      ["01c", null],
      ["101x", null],
      ["1a2", null],
      ["10z", "zzzzzzzzzz"],
    ],
    [
      "prefix_totals",
      "Count target spans",
      "Given [integer list, target], count nonempty contiguous slices summing to target. Include overlapping slices and negative numbers.",
      `values, target = x
counts={0:1}
running=answer=0
for v in values:
    running+=v
    answer+=counts.get(running-target,0)
    counts[running]=counts.get(running,0)+1
return answer`,
      "Each matching earlier prefix marks a valid starting boundary. Count before storing the current prefix to exclude empty slices.",
      [[[1, -1, 1], 1], 3],
      [[[0, 0], 0], 3],
      [[[], 2], 0],
      [[[2, 1], 4], 0],
    ],
    [
      "board_path",
      "Count moves through a board",
      "Given a rectangular list of strings with . open and # blocked, count paths from top left to bottom right using only down and right moves. An empty board gives 0.",
      `if not x: return 0
dp=[1]+[0]*(len(x[0])-1)
for row in x:
    for j,c in enumerate(row):
        if c=='#': dp[j]=0
        elif j: dp[j]+=dp[j-1]
return dp[-1]`,
      "Each cell receives paths from above and left. A blocked cell resets its contribution to zero.",
      [["...", "..."], 3],
      [[".#", ".."], 1],
      [["#"], 0],
      [[], 0],
    ],
  ]),
  ...practiceSet("py", "Extreme", [
    [
      "cheapest_ride",
      "Choose a fare with a leg limit",
      "Given [directed edges, start, end, max_legs], each edge [from,to,cost] has a positive cost. Return the minimum total fare using at most max_legs edges or -1 if unreachable. Start equals end costs zero.",
      `edges,start,end,k=x
cost={start:0}
for _ in range(k):
    previous=cost.copy()
    for a,b,w in edges:
        if a in previous:
            cost[b]=min(cost.get(b,float('inf')),previous[a]+w)
return cost.get(end,-1)`,
      "Read costs from the previous layer so one iteration cannot chain multiple legs.",
      [
        [
          [
            ["a", "b", 1],
            ["b", "c", 1],
            ["a", "c", 8],
          ],
          "a",
          "c",
          1,
        ],
        8,
      ],
      [
        [
          [
            [1, 2, 3],
            [2, 3, 4],
          ],
          1,
          3,
          2,
        ],
        7,
      ],
      [[[], 2, 3, 1], -1],
      [[[], 1, 1, 0], 0],
    ],
    [
      "min_cover",
      "Find a minimum text window",
      "Given [text, need], return the shortest substring containing every character in need with its required multiplicity. Prefer earliest on ties. Return empty text for empty need or no match.",
      `from collections import Counter
s,t=x
if not t: return ''
counts=Counter(t)
missing=len(t)
left=0
best=''
for right,c in enumerate(s):
    missing-=counts[c]>0
    counts[c]-=1
    while missing==0:
        if not best or right-left+1<len(best): best=s[left:right+1]
        counts[s[left]]+=1
        missing+=counts[s[left]]>0
        left+=1
return best`,
      "Track missing occurrences rather than distinct letters. Shrink only while the window remains valid.",
      [["ADOBECODEBANC", "ABC"], "BANC"],
      [["aaab", "aab"], "aab"],
      [["xyz", "aa"], ""],
      [["abxba", "ab"], "ab"],
    ],
    [
      "jump_cost",
      "Cross a weighted grid",
      "Given a nonempty rectangular matrix of nonnegative entry costs with -1 walls, find the cheapest four-direction path from top left to bottom right. Exclude the start cost. Return -1 for blocked endpoints or no path.",
      `from heapq import heappop,heappush
if x[0][0]<0:return -1
heap=[(0,0,0)]
seen=set()
while heap:
    d,r,c=heappop(heap)
    if (r,c) in seen: continue
    seen.add((r,c))
    if r==len(x)-1 and c==len(x[0])-1: return d
    for a,b in ((r+1,c),(r-1,c),(r,c+1),(r,c-1)):
        if 0<=a<len(x) and 0<=b<len(x[0]) and x[a][b]>=0 and (a,b) not in seen:
            heappush(heap,(d+x[a][b],a,b))
return -1`,
      "A priority queue expands the cheapest reachable cell first. Finalize a cell when popped, not when discovered.",
      [
        [
          [9, 5, 1],
          [1, 1, 1],
        ],
        3,
      ],
      [
        [
          [0, -1],
          [-1, 0],
        ],
        -1,
      ],
      [[[8]], 0],
      [[[-1]], -1],
    ],
    [
      "edit_cost",
      "Repair a mistyped word",
      "Given [source, target] strings of up to 50 letters, return the minimum number of single-character insertions, deletions and replacements required to transform source into target.",
      `a,b=x
prev=list(range(len(b)+1))
for i,c in enumerate(a,1):
    row=[i]
    for j,t in enumerate(b,1):
        row.append(min(prev[j]+1,row[-1]+1,prev[j-1]+(c!=t)))
    prev=row
return prev[-1]`,
      "Align prefixes. The last operation consumes a source character, a target character or both.",
      [["kitten", "sitting"], 3],
      [["", "hello"], 5],
      [["abc", "abc"], 0],
      [["ab", "ba"], 2],
    ],
    [
      "max_load",
      "Load a delivery van",
      "Given [capacity, packages], each package [weight, value] can be taken at most once. Maximize total value without exceeding capacity. Weights are positive integers and capacity is at most 200.",
      `capacity,items=x
dp=[0]*(capacity+1)
for weight,value in items:
    for size in range(capacity,weight-1,-1):
        dp[size]=max(dp[size],value+dp[size-weight])
return dp[-1]`,
      "Update capacities backward so a package cannot benefit from its own update in the same round.",
      [
        [
          5,
          [
            [2, 3],
            [3, 4],
            [5, 6],
          ],
        ],
        7,
      ],
      [[8, [[2, 4]]], 4],
      [[0, [[1, 9]]], 0],
    ],
    [
      "stream_windows",
      "Monitor rolling peaks",
      "Given [integers, width], return the maximum of every consecutive window in order. Return [] for width outside 1 through the list length. Try linear time.",
      `from collections import deque
values,k=x
if k<=0:return []
q=deque()
out=[]
for i,v in enumerate(values):
    while q and q[0]<=i-k:q.popleft()
    while q and values[q[-1]]<=v:q.pop()
    q.append(i)
    if i+1>=k:out.append(values[q[0]])
return out`,
      "Maintain indices by decreasing value. Larger later values outlive smaller earlier ones.",
      [
        [[4, 1, 3, 2, 5], 2],
        [4, 3, 3, 5],
      ],
      [
        [[-4, -2, -2], 2],
        [-2, -2],
      ],
      [[[1], 2], []],
      [[[4], 0], []],
    ],
    [
      "task_gains",
      "Book profitable jobs",
      "Given unsorted [start,end,payment] jobs with start < end, maximize total payment from nonoverlapping jobs. End and next start can coincide. You may skip every job.",
      `from bisect import bisect_right
ends=[]
dp=[0]
for a,b,v in sorted(x,key=lambda row:row[1]):
    j=bisect_right(ends,a)
    dp.append(max(dp[-1],v+dp[j]))
    ends.append(b)
return dp[-1]`,
      "Sort by finish time and use binary search for the last compatible prefix before taking a job.",
      [
        [
          [3, 5, 8],
          [1, 5, 12],
          [1, 3, 6],
        ],
        14,
      ],
      [
        [
          [0, 10, 20],
          [1, 2, 1],
        ],
        20,
      ],
      [[[2, 4, -8]], 0],
      [[], 0],
    ],
    [
      "resource_groups",
      "Merge shared accounts",
      "Each row contains distinct strings identifying accounts owned together. Links are transitive. Return all connected groups, sorting each group alphabetically and the groups by first member. Ignore empty rows.",
      `links={}
for row in x:
    for name in row:
        links.setdefault(name,set()).add(row[0])
        links[row[0]].add(name)
out=[]
for root in sorted(links):
    if root not in links:continue
    group=set()
    todo=[root]
    while todo:
        v=todo.pop()
        if v in group:continue
        group.add(v)
        todo.extend(links.pop(v))
    out.append(sorted(group))
return out`,
      "A star centered on each row’s first account connects its members without adding every possible pair.",
      [
        [["b", "c"], ["a", "d"], ["c", "d"], ["z"]],
        [["a", "b", "c", "d"], ["z"]],
      ],
      [[], []],
      [
        [["z", "a"], [], ["q"]],
        [["a", "z"], ["q"]],
      ],
    ],
    [
      "break_words",
      "Restore lost spaces",
      "Given [text, dictionary] with nonempty dictionary words, return the fewest words that concatenate into text. Return the lexicographically smallest list on ties, [] for empty text or None if impossible.",
      `text,words=x
dp={0:[]}
for i in range(len(text)):
    if i not in dp:continue
    for w in words:
        if not text.startswith(w,i):continue
        end=i+len(w)
        seq=dp[i]+[w]
        if end not in dp or (len(seq),seq)<(len(dp[end]),dp[end]):dp[end]=seq
return dp.get(len(text))`,
      "Keep one best segmentation per endpoint and compare word counts before comparing the word lists.",
      [
        ["catsand", ["cat", "cats", "sand", "and"]],
        ["cat", "sand"],
      ],
      [["abc", ["a", "abc", "bc"]], ["abc"]],
      [["x", ["y"]], null],
      [["", []], []],
    ],
  ]),
  ...practiceSet("py", "Nightmare", [
    [
      "key_escape",
      "Escape a locked maze",
      "In rectangular strings, S marks start, E exit, # walls and . floor. Collect lowercase a through d keys permanently by stepping on them. Uppercase A through D doors require matching keys. Return fewest four-direction moves to E, or -1. There is one S and one E.",
      `from collections import deque
start=next((r,c) for r,row in enumerate(x) for c,v in enumerate(row) if v=='S')
q=deque([(*start,0,0)])
seen=set()
while q:
    r,c,keys,d=q.popleft()
    if not (0<=r<len(x) and 0<=c<len(x[0])):continue
    t=x[r][c]
    if t=='#':continue
    if t=='E':return d
    if t in 'ABCD' and not (keys & (1<<'ABCD'.index(t))):continue
    if t in 'abcd':keys|=1<<'abcd'.index(t)
    if (r,c,keys) in seen:continue
    seen.add((r,c,keys))
    for a,b in [(0,1),(1,0),(0,-1),(-1,0)]:q.append((r+a,c+b,keys,d+1))
return -1`,
      "The same cell may lead to different paths after collecting a key. Search pairs of positions and key sets breadth first.",
      [["S.AE", "#a##"], 5],
      [["SAE"], -1],
      [["SabABE"], 5],
      [["S#E", "..."], 4],
    ],
    [
      "visit_cycle",
      "Plan a courier circuit",
      "Given an n by n directed cost matrix for 1 to 9 locations, visit each location once starting at 0 and return to 0. Negative entries mean no edge. Return [minimum total, route including both zeroes], preferring lexicographically smallest route on ties. Return [] if impossible and [0,[0,0]] for one location.",
      `from functools import lru_cache
n=len(x)
if n==1:return [0,[0,0]]
@lru_cache(None)
def visit(i,remaining):
    if not remaining:return [x[i][0],[i,0]] if x[i][0]>=0 else []
    best=[]
    for j in remaining:
        if x[i][j]<0:continue
        tail=visit(j,remaining-{j})
        if not tail:continue
        option=[x[i][j]+tail[0],[i]+tail[1]]
        if not best or option<best:best=option
    return best
return visit(0,frozenset(range(1,n)))`,
      "Memoize the best suffix for a location and remaining stops. Compare complete cost and route pairs, including the final return edge.",
      [
        [
          [0, 1, 1],
          [1, 0, 1],
          [1, 1, 0],
        ],
        [3, [0, 1, 2, 0]],
      ],
      [
        [
          [0, 3],
          [-1, 0],
        ],
        [],
      ],
      [[[0]], [0, [0, 0]]],
      [
        [
          [0, 5, 1],
          [2, 0, 1],
          [7, 2, 0],
        ],
        [5, [0, 2, 1, 0]],
      ],
    ],
    [
      "critical_links",
      "Find single points of failure",
      "Given [node count, undirected edges], nodes are numbered from zero. Return each [smaller, larger] endpoint pair whose single edge removal increases component count. Parallel edges and disconnected graphs are allowed. Sort pairs lexicographically. At most 80 nodes.",
      `n,edges=x
graph=[[] for _ in range(n)]
for i,(u,v) in enumerate(edges):
    graph[u].append((v,i))
    graph[v].append((u,i))
seen={}
low={}
out=[]
def dfs(u,edge):
    seen[u]=low[u]=len(seen)
    for v,i in graph[u]:
        if i==edge:continue
        if v in seen:low[u]=min(low[u],seen[v])
        else:
            dfs(v,i)
            low[u]=min(low[u],low[v])
            if low[v]>seen[u]:out.append(sorted([u,v]))
for u in range(n):
    if u not in seen:dfs(u,-1)
return sorted(out)`,
      "Track the earliest ancestor reachable below each child. Skip only the exact parent edge so a parallel edge remains a valid detour.",
      [
        [
          4,
          [
            [0, 1],
            [1, 2],
            [2, 0],
            [3, 2],
          ],
        ],
        [[2, 3]],
      ],
      [
        [
          2,
          [
            [0, 1],
            [1, 0],
          ],
        ],
        [],
      ],
      [
        [
          5,
          [
            [3, 4],
            [1, 0],
          ],
        ],
        [
          [0, 1],
          [3, 4],
        ],
      ],
    ],
    [
      "nested_orders",
      "Process nested inventory changes",
      "Start with zero units. Commands are integers (signed stock changes), begin, commit or undo. begin saves current stock, commit keeps changes and removes the newest snapshot, undo restores and removes it. Reject negative resulting stock or commit/undo without a snapshot. Roll back unclosed scopes at the end. Return [final stock, rejection count].",
      `qty=bad=0
stack=[]
for op in x:
    if op=='begin':stack.append(qty)
    elif op in ('commit','undo'):
        if not stack:bad+=1
        else:
            before=stack.pop()
            if op=='undo':qty=before
    elif qty+op<0:bad+=1
    else:qty+=op
return [stack[0] if stack else qty,bad]`,
      "A snapshot stack allows the outer scope to undo an inner commit. Rejections are audit events and stay counted.",
      [
        [4, "begin", -2, "begin", 8, "commit", "undo"],
        [4, 0],
      ],
      [
        ["commit", -1, "undo"],
        [0, 3],
      ],
      [
        [5, "begin", -7, 2],
        [5, 1],
      ],
      [
        [1, "begin", 2, "commit"],
        [3, 0],
      ],
    ],
    [
      "meeting_chain",
      "Assign timed jobs",
      "Given [worker count, jobs], each job is [arrival, duration] in input order with positive duration. Process by arrival then original index. Always use the smallest numbered worker free at arrival, or the first to become free with ties by worker number. Workers start free at time 0. Return [zero-based worker, actual start] per job in original order.",
      `from heapq import heappop,heappush
n,jobs=x
free=list(range(n))
busy=[]
out=[None]*len(jobs)
for i in sorted(range(len(jobs)),key=lambda i:jobs[i][0]):
    t,d=jobs[i]
    while busy and busy[0][0]<=t:
        heappush(free,heappop(busy)[1])
    if free:w=heappop(free)
    else:t,w=heappop(busy)
    out[i]=[w,t]
    heappush(busy,(t+d,w))
return out`,
      "Separate workers free at arrival from those ordered by release time. Preserve original indices when sorting.",
      [
        [
          2,
          [
            [2, 1],
            [0, 5],
            [0, 2],
          ],
        ],
        [
          [1, 2],
          [0, 0],
          [1, 0],
        ],
      ],
      [
        [
          1,
          [
            [0, 3],
            [1, 1],
            [1, 2],
          ],
        ],
        [
          [0, 0],
          [0, 3],
          [0, 4],
        ],
      ],
      [
        [
          2,
          [
            [0, 2],
            [0, 2],
            [1, 1],
          ],
        ],
        [
          [0, 0],
          [1, 0],
          [0, 2],
        ],
      ],
      [[1, []], []],
    ],
    [
      "match_pattern",
      "Match a wildcard path",
      "Given [text, pattern] strings up to 60 characters, return whether the entire case-sensitive text matches. ? matches one character, * matches any sequence including empty, and every other character is literal. Consecutive stars are allowed.",
      `from functools import lru_cache
s,p=x
@lru_cache(None)
def match(i,j):
    if j==len(p):return i==len(s)
    if p[j]=='*':return match(i,j+1) or (i<len(s) and match(i+1,j))
    return i<len(s) and p[j] in ('?',s[i]) and match(i+1,j+1)
return match(0,0)`,
      "A star can consume nothing or consume one character and remain active. Memoize index pairs to avoid repeating the same suffix match.",
      [["abbbc", "a**?c"], true],
      [["ac", "a?c"], false],
      [["", "**"], true],
      [["abc", "a*B"], false],
      [["x.y", "x.y"], true],
    ],
    [
      "closest_subset",
      "Partition cargo",
      "Given up to 16 positive weights, split all items between two trucks to minimize absolute weight difference. Return [difference, sorted zero-based indices on truck A]. Truck A must contain item zero. On ties choose the lexicographically smallest index list. Input is nonempty.",
      `total=sum(x)
states={0:[]}
for i in range(len(x)-1,0,-1):
    for weight,indices in list(states.items()):
        key=weight+x[i]
        alt=[i]+indices
        if key not in states or alt<states[key]:states[key]=alt
return min([abs(total-2*(w+x[0])),[0]+ids] for w,ids in states.items())`,
      "Build subsets from right to left so prepending a smaller index preserves tie ordering. Keep the best index list for each sum.",
      [
        [1, 2, 3],
        [0, [0, 1]],
      ],
      [[4], [4, [0]]],
      [
        [2, 2, 2, 2],
        [0, [0, 1]],
      ],
      [
        [5, 2, 2],
        [1, [0]],
      ],
    ],
    [
      "pipe_capacity",
      "Route maximum flow",
      "Given [node count, directed pipes], each pipe [from,to,capacity] carries a nonnegative integer flow up to capacity. Nodes run from 0 through n-1 with 2 to 30 nodes. Return maximum total flow from 0 to n-1, conserving flow elsewhere. Parallel pipes add capacity.",
      `from collections import deque
n,edges=x
cap=[[0]*n for _ in range(n)]
for u,v,c in edges:cap[u][v]+=c
total=0
while True:
    prev={0:None}
    q=deque([0])
    while q:
        u=q.popleft()
        for v,c in enumerate(cap[u]):
            if c>0 and v not in prev:
                prev[v]=u
                q.append(v)
    if n-1 not in prev:return total
    route=[]
    v=n-1
    while v:
        u=prev[v]
        route.append((u,v))
        v=u
    d=min(cap[u][v] for u,v in route)
    total+=d
    for u,v in route:
        cap[u][v]-=d
        cap[v][u]+=d`,
      "Find a path with residual capacity. Reverse capacity lets later paths undo earlier routing decisions.",
      [
        [
          3,
          [
            [0, 1, 2],
            [0, 1, 4],
            [1, 2, 5],
          ],
        ],
        5,
      ],
      [
        [
          4,
          [
            [0, 1, 1],
            [0, 2, 2],
            [1, 3, 2],
            [2, 3, 1],
            [2, 1, 1],
          ],
        ],
        3,
      ],
      [[2, []], 0],
      [
        [
          6,
          [
            [0, 1, 1],
            [0, 2, 1],
            [1, 3, 1],
            [1, 4, 1],
            [2, 3, 1],
            [3, 5, 1],
            [4, 5, 1],
          ],
        ],
        2,
      ],
    ],
    [
      "decode_message",
      "Count valid decodings",
      "A nonempty string contains decimal digits and * symbols. Each * independently represents any digit 1 through 9. Split the resulting digits into codes 1 through 26, disallowing leading zeroes. Count all choices and splits modulo 1000000007. Return zero for empty input.",
      `if not x:return 0
def choices(c):
    return '123456789' if c=='*' else c
prev,cur=0,1
for i,c in enumerate(x):
    one=sum(b!='0' for b in choices(c))
    two=0
    if i:
        two=sum(10<=int(a+b)<=26 for a in choices(x[i-1]) for b in choices(c))
    prev,cur=cur,(one*cur+two*prev)%1000000007
return cur`,
      "A decoding ends in either a one-digit code or a two-digit code. Multiply the number of ways to form that code by the number of ways to decode the remaining prefix.",
      ["**", 96],
      ["*0", 2],
      ["06", 0],
      ["1*", 18],
      ["", 0],
      ["226", 3],
    ],
  ]),
];
