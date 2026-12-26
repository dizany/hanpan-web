"use strict";
const directions=[[1,0],[0,1],[1,1],[1,-1]];
const layouts=['마상상마','상마마상','상마상마','마상마상'];
const names=['','궁','차','포','마','상','사','졸'];
function setup(kind,a=0,b=0){
    const board=Array(kind==='o'?225:90).fill(0);
    if(kind==='o') return board;
    for(const side of [1,-1]){
        const put=(x,y,v)=>{ board[side===1?y*9+x:(9-y)*9+8-x]=side*v };
        const pair=layouts[side===1?a:b];
        [2,0,0,6,0,6,0,0,2].forEach((v,x)=>put(x,9,v));
        [1,2,6,7].forEach((x,i)=>put(x,9,pair[i]==='마'?4:5));
        put(4,8,1); put(1,7,3); put(7,7,3);
        for(let x=0;x<9;x+=2)put(x,6,7);
    }
    return board;
}
// Each line includes four intersections on either side and one extra for overlines.
function lines(b,i,s){
    return directions.map(([dx,dy])=>{
        let line='';
        for(let n=-5;n<=5;n++){
            const x=i%15+n*dx,y=Math.floor(i/15)+n*dy;
            const v=x<0||x>14||y<0||y>14?-s:b[y*15+x];
            line+=n===0||v===s?'X':v===0?'.':'#';
        }
        return line;
    });
}
function stone(b,i,s,r){
    const ls=lines(b,i,s);
    const lengths=ls.map(l=>1+l.slice(0,5).match(/X*$/)[0].length+l.slice(6).match(/^X*/)[0].length);
    if(lengths.includes(5))return {win:true};
    if(lengths.some(n=>n>5))return r.long==='금지'?{bad:'장목 금지'}:r.long==='승리'?{win:true}:{};
    let threes=0;const fours=new Set();
    ls.forEach((line,d)=>{
        let open=false;
        for(let pos=0;pos<=6;pos++){
            if(pos>5||pos+4<5)continue;
            const window=line.slice(pos,pos+5);
            if((window.match(/X/g)||[]).length===4&&window.includes('.')&&
               (r.long==='승리'||(line[pos-1]!=='X'&&line[pos+5]!=='X'))){
                fours.add(d+':'+Array.from(window,(c,k)=>c==='X'?pos+k:'').filter(k=>k!=='').join(','));
            }
        }
        for(let pos=0;pos<=5;pos++){
            const w=line.slice(pos,pos+6);
            if(pos<5&&pos+5>5&&/^\.[X.]{4}\.$/.test(w)&&(w.match(/X/g)||[]).length===3)open=true;
        }
        if(open)threes++;
    });
    if(r.four&&fours.size>=2)return {bad:'4·4 금지'};
    if(r.three&&threes>=2)return {bad:'3·3 금지'};
    return {};
}
function palace(x,y){return x>=3&&x<=5&&(y<=2||y>=7);}
function diagonal(x,y,X,Y){
    if(!palace(x,y)||!palace(X,Y)||Math.abs(X-x)!==Math.abs(Y-y)||Math.abs(Y-y)>2)return false;
    const cy=y<3?1:8;
    return (x-4===y-cy&&X-4===Y-cy)||(x-4===cy-y&&X-4===cy-Y);
}
function reaches(b,i,j){
    const p=b[i],x=i%9,y=Math.floor(i/9),X=j%9,Y=Math.floor(j/9);
    const dx=X-x,dy=Y-y,a=Math.abs(dx),h=Math.abs(dy),sx=Math.sign(dx),sy=Math.sign(dy);
    if(!p||i===j||p*b[j]>0)return false;
    const at=(u,v)=>b[v*9+u];
    const diag=diagonal(x,y,X,Y);
    switch(Math.abs(p)){
    case 1:case 6:return (p>0?Y>=7:Y<=2)&&palace(X,Y)&&((a+h===1)||(diag&&a===1));
    case 7:return h===0&&a===1||dy===-Math.sign(p)&&(a===0||a===1&&diag);
    case 4:return a*h===2&&!at(x+(a===2?sx:0),y+(h===2?sy:0));
    case 5:
        if(a*h!==6||a+h!==5)return false;
        return a===3?!at(x+sx,y)&&!at(x+2*sx,y+sy):!at(x,y+sy)&&!at(x+sx,y+2*sy);
    default:
        if(a&&h&&!diag)return false;
        let screens=[];
        for(let k=1;k<Math.max(a,h);k++){const v=at(x+k*sx,y+k*sy);if(v)screens.push(v);}
        return Math.abs(p)===2?screens.length===0:screens.length===1&&Math.abs(screens[0])!==3&&Math.abs(b[j])!==3;
    }
}
function moved(b,i,j){const next=b.slice();next[j]=next[i];next[i]=0;return next;}
function check(b,s){const king=b.indexOf(s);return b.some((v,i)=>v*s<0&&reaches(b,i,king));}
function legal(b,i,j){return Math.abs(b[j])!==1&&reaches(b,i,j)&&!check(moved(b,i,j),Math.sign(b[i]));}
function moves(b,s){let result=[];b.forEach((v,i)=>{if(v*s>0)for(let j=0;j<90;j++)if(legal(b,i,j))result.push([i,j]);});return result;}
const values=[0,10000,130,75,50,32,30,18];
function evaluateMove(b,i,j,s,level){
    const next=moved(b,i,j);
    let score=values[Math.abs(b[j])]+(check(next,-s)?10:0)+(4-Math.abs(j%9-4))*0.45;
    if(level>=2){
        let risk=0;
        for(let k=0;k<90;k++)if(next[k]*s<0&&legal(next,k,j))risk=values[Math.abs(b[i])];
        score-=risk*0.8;
    }
    if(level>=3){
        const replies=moves(next,-s);
        if(!replies.length&&check(next,-s))return 99999;
        score-=Math.max(0,...replies.map(([,to])=>values[Math.abs(next[to])]))*0.55;
    }
    return score;
}
function choose(g){
    if(g.level===4)return expertMove(g);
    const b=g.board,s=g.side,level=g.level;
    let best=null,high=-Infinity;
    const offer=(m,v)=>{if(v>high){best=m;high=v;}};
    if(g.kind==='j'){
        for(const [i,j] of moves(b,s))offer([i,j],evaluateMove(b,i,j,s,level)+Math.random()*[90,40,16,8,1][level]);
    }else{
        for(let i=0;i<225;i++){
            if(b[i])continue;
            const own=stone(b,i,s,g.rule),opp=stone(b,i,-s,g.rule);
            if(own.bad)continue;
            const shape=(side)=>lines(b,i,side).reduce((total,line)=>{
                let max=0;
                for(let k=1;k<=5;k++){const w=line.slice(k,k+5);if(!w.includes('#'))max=Math.max(max,(w.match(/X/g)||[]).length);}
                return total+Math.pow(5,max);
            },0);
            const center=14-Math.abs(i%15-7)-Math.abs(Math.floor(i/15)-7);
            offer([-1,i],(own.win?1e6:0)+(opp.win?5e5:0)+shape(s)+shape(-s)*(0.45+level*0.12)+center+Math.random()*[500,160,45,12,1][level]);
        }
    }
    return best;
}
