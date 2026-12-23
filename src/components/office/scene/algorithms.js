const files = [
 ['dijkstra.py', `from heapq import heappop, heappush
from math import inf
def dijkstra(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, u = heappop(heap)
        if d != dist[u]:
            continue
        for v, w in graph[u]:
            alt = d + w
            if alt < dist.get(v, inf):
                dist[v] = alt
                heappush(heap, (alt, v))
    return dist`],
 ['breadth_first_search.py', `from collections import deque

def bfs(graph, start):
    queue = deque([start])
    seen = {start}
    while queue:
        u = queue.popleft()
        yield u
        for v in graph[u]:
            if v not in seen:
                seen.add(v)
                queue.append(v)`],
 ['depth_first_search.py', `def dfs(graph, start):
    seen = set()

    def visit(u):
        seen.add(u)
        yield u
        for v in graph[u]:
            if v not in seen:
                yield from visit(v)

    yield from visit(start)`],
 ['topological_sort.py', `def topological_sort(graph):
    order, state = [], {}
    def visit(u):
        if state.get(u) == 1:
            raise ValueError("cycle")
        if state.get(u) == 2:
            return
        state[u] = 1
        for v in graph[u]:
            visit(v)
        state[u] = 2
        order.append(u)
    for u in graph:
        visit(u)
    return order[::-1]`]
]
const keywords = new Set('def from import while if in for not or continue return yield raise'.split(' '))
const calls = new Set('heappop heappush deque set ValueError'.split(' '))
// Indentation appears with the newline, as in an editor with auto-indent.
const scripts = files.map(([name,source])=>{
 const steps = source.match(/\n *|./g)
 return {name,steps,duration:steps.length/16+4}
})
const cycle = scripts.reduce((sum,s)=>sum+s.duration,0)
export function drawPython(c,typing,clock){
 let time = typing % cycle
 for(const {name,steps,duration} of scripts){
  if(time>=duration){time-=duration;continue}
  const lines=steps.slice(0,1+Math.floor(time*16)).join('').split('\n')
  c.save()
  c.beginPath();c.rect(0,0,502,384);c.clip()
  c.fillStyle='#201f37';c.fillRect(0,0,502,384)
  c.fillStyle='#36324f';c.fillRect(0,0,502,38)
  c.font='bold 20px monospace';c.textBaseline='middle'
  c.fillStyle='#f7dc90';c.fillText(name,14,20)
  const cell=c.measureText('M').width
  lines.forEach((line,i)=>{
   let x=12,y=51+i*22
   if(i===lines.length-1){
    c.fillStyle='#302d49';c.fillRect(0,y-11,502,22)
   }
   for(const word of line.match(/"[^"]*"?|\w+|./g)||[]){
    c.fillStyle=keywords.has(word)?'#e3acff':calls.has(word)?'#8de8dc':
     word.startsWith('"')?'#b3f5ae':/^\d/.test(word)?'#ffbb94':
     /^\w/.test(word)?'#eff1ff':'#91caff'
    c.fillText(word,x,y)
    x+=word.length*cell
   }
   if(i===lines.length-1&&clock%1<.65){
    c.fillStyle='#b3f5ae';c.fillRect(x,y-10,3,20)
   }
  })
  c.restore()
  return
 }
}
