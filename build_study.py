import argparse, collections, json, re
from pathlib import Path
import chess, chess.pgn
a=argparse.ArgumentParser();a.add_argument('pgn',type=Path);a.add_argument('dest',type=Path)
args=a.parse_args()
def notes(*parts):
    txt=' '.join(x for x in parts if x)
    marks=[]
    for key,raw in re.findall(r'\[%(csl|cal)\s+([^\]]+)\]',txt):
        for mark in raw.split(','):
            mark=mark.strip()
            if re.fullmatch('[GRBY][a-h][1-8]'+('[a-h][1-8]' if key=='cal' else ''),mark) and mark not in marks: marks.append(mark)
    clean=re.sub(r'\[%[^\]]*\]|\[#\]',' ',txt)
    return ' '.join(clean.split()),marks
def build(g,ci):
    arr=[]
    def add(n,b,parent=None,label='',ply=0,move=None):
        note,marks=notes(getattr(n,'starting_comment',''),n.comment)
        j=len(arr)
        arr.append(dict(f=b.board_fen(),t=b.turn and 'w' or 'b',c=[],p=parent,s=label,n=note,a=marks,g=sorted(n.nags),d=ply,u=move.uci() if move is not None else None))
        for edge in n.variations:
            m=edge.move
            move_label=f"{b.fullmove_number}{'.' if b.turn else '...'} {b.san(m)}"
            assert m==chess.Move.null() or b.is_legal(m),(ci,move_label)
            b.push(m);k=add(edge,b,j,move_label,ply+1,m);b.pop()
            arr[j]['c'].append(k)
        return j
    b=g.board();add(g,b)
    w=g.headers.get('White','?'); bl=g.headers.get('Black','?')
    event=g.headers.get('Event','?')
    has_position='байрлал' in w.lower()
    title=w if has_position else ' • '.join(x for x in (w,bl) if x not in ('?','-','')) or (event if event!='?' else f'Бүлэг {ci+1}')
    h={k:v for k,v in g.headers.items() if k in ('Event','White','Black','Date','Opening','ECO','Annotator') and v not in ('?','????.??.??')}
    kind='Гараа' if g.headers.get('Opening') and not has_position else 'Байрлал'
    line=[];i=0
    while arr[i]['c']:i=arr[i]['c'][0];line.append(i)
    return dict(title=title,meta=h,kind=kind,nodes=arr,main=line)
chapters=[]; errors=[]
with args.pgn.open(encoding='utf-8-sig') as f:
    while (g:=chess.pgn.read_game(f)) is not None:
        if g.errors: errors.append((len(chapters)+1,[str(e) for e in g.errors]))
        chapters.append(build(g,len(chapters)))
assert chapters
summary=dict(chapters=len(chapters),moves=sum(len(c['nodes'])-1 for c in chapters),notes=sum(bool(n['n']) for c in chapters for n in c['nodes'][1:]),branches=sum(len(n['c'])>1 for c in chapters for n in c['nodes']),errors=errors)
args.dest.write_text('window.STUDY = '+json.dumps(dict(chapters=chapters,stats=summary),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';\n',encoding='utf-8')
print(json.dumps(summary,ensure_ascii=False))
