// Search both players' replies. Keep the last fully searched depth on timeout.
function expertMove(game, budget=1550){
    const janggi=game.kind==='j', board=game.board.slice(), rule=game.rule;
    const deadline=Date.now()+budget, timeout={}, mate=10000000;
    const cache=new Map();
    let nodes=0;
    function timeCheck(){if(Date.now()>deadline)throw timeout;}
    function pattern(line){
        if(/\.XXXX\./.test(line))return 48000;
        if(/XXXX\.|\.XXXX|XXX\.X|XX\.XX|X\.XXX/.test(line))return 5800;
        if(/\.XXX\.|\.XX\.X\.|\.X\.XX\./.test(line))return 1400;
        if(/\.XX\.|\.X\.X\./.test(line))return 94;
        return 8;
    }
    function threat(i,s){
        const key=s+':'+lines(board,i,s).join('/');
        if(cache.has(key))return cache.get(key);
        const result=stone(board,i,s,rule);
        let score=0;
        if(result.win)score=mate;
        else if(result.bad)score=-1;
        else{
            const weights=key.slice(2+(s<0?1:0)).split('/').map(pattern).sort((a,b)=>b-a);
            score=weights.reduce((a,b)=>a+b,0);
            if(weights[1]>=1400)score+=weights[0]>=5800?35000:8000;
        }
        cache.set(key,score);return score;
    }
    function nearby(i){
        const x=i%15,y=Math.floor(i/15);
        for(let v=Math.max(0,y-2);v<=Math.min(14,y+2);v++)
            for(let u=Math.max(0,x-2);u<=Math.min(14,x+2);u++)
                if(board[v*15+u])return true;
        return false;
    }
    function gomokuList(s){
        const all=[],wins=[],blocks=[];
        for(let i=0;i<225;i++){
            if(board[i]||!nearby(i))continue;
            const own=threat(i,s);
            if(own<0)continue;
            const enemy=Math.max(0,threat(i,-s));
            const rank=own+enemy*0.92-Math.abs(i%15-7)-Math.abs(Math.floor(i/15)-7);
            const m={i:-1,j:i,rank,own,enemy};
            all.push(m);
            if(own===mate)wins.push(m);
            if(enemy===mate)blocks.push(m);
        }
        const list=wins.length?wins:blocks.length?blocks:all;
        return list.sort((a,b)=>b.rank-a.rank);
    }
    function position(p,i){
        const x=i%9,center=4-Math.abs(x-4),y=Math.floor(i/9);
        const advance=p>0?9-y:y;
        switch(Math.abs(p)){
            case 7:return advance*2+center;
            case 4:case 5:return Math.min(advance,5)*2+center;
            case 2:case 3:return Math.min(advance,4)+center*0.5;
            default:return 0;
        }
    }
    function janggiList(s){
        return moves(board,s).map(([i,j])=>({i,j,rank:(board[j]?values[Math.abs(board[j])]*12-values[Math.abs(board[i])]*0.07:0)+position(board[i],j)-position(board[i],i)})).sort((a,b)=>b.rank-a.rank);
    }
    function material(s){
        let score=0;
        for(let i=0;i<90;i++)if(board[i])score+=Math.sign(board[i])*(values[Math.abs(board[i])]+position(board[i],i));
        return score*s;
    }
    function after(m,s,fn){
        const captured=board[m.j],piece=janggi?board[m.i]:s;
        if(janggi)board[m.i]=0;
        board[m.j]=piece;
        try{return fn();}finally{board[m.j]=captured;if(janggi)board[m.i]=piece;}
    }
    function search(s,depth,alpha,beta,ply){
        if((++nodes%8)===0)timeCheck();
        if(janggi&&depth===0&&!check(board,s))return material(s);
        const list=janggi?janggiList(s):gomokuList(s);
        if(!list.length)return janggi&&check(board,s)?-mate+ply:0;
        if(!janggi&&list[0].own===mate)return mate-ply;
        if(depth===0){
            if(janggi)return material(s);
            const attack=Math.max(...list.map(m=>m.own));
            const defence=Math.max(...list.map(m=>m.enemy));
            return attack-defence*0.65;
        }
        let best=-Infinity;
        for(const m of (janggi?list:list.slice(0,7))){
            const score=after(m,s,()=>-search(-s,depth-1,-beta,-alpha,ply+1));
            best=Math.max(score,best);alpha=Math.max(alpha,best);
            if(alpha>=beta)break;
        }
        return best;
    }
    const s=game.side;
    if(!janggi&&!board.some(Boolean))return [-1,112];
    let root=janggi?janggiList(s):gomokuList(s).slice(0,12);
    if(!root.length)return null;
    let best=root[0];
    if(!janggi&&best.own===mate)return [-1,best.j];
    for(let depth=1;depth<=6;depth++){
        let winner=best,alpha=-Infinity;
        try{
            for(const m of root){
                timeCheck();
                const score=after(m,s,()=>-search(-s,depth-1,-Infinity,-alpha,1));
                if(score>alpha){alpha=score;winner=m;}
            }
        }catch(err){if(err===timeout)break;throw err;}
        best=winner;root=[best,...root.filter(m=>m!==best)];
        if(alpha>mate-100)break;
    }
    return [best.i,best.j];
}
