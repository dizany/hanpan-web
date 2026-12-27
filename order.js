const homeOrder=(()=>{
    const key='hanpan-card-order';
    const cards=()=>Array.from(view.querySelectorAll(':scope > .card[data-game]'));
    let drag,blockClick=false;
    function restore(){
        const list=Array.from(view.querySelectorAll(':scope > .card'));
        for(const card of list)card.dataset.game=card.querySelector('h2').textContent;
        let order;
        try{order=JSON.parse(localStorage.getItem(key))}catch{}
        if(Array.isArray(order)){
            if(!order.includes('괴수 대소동'))order.unshift('괴수 대소동');
            for(const g of ['행성 합체','네온 디펜스','별빛 서바이버'])if(!order.includes(g))order.unshift(g);
            for(const g of ['별빛 스도쿠','별빛 버블','별빛 솔리테어','네온 지뢰찾기','블록 블라스트','별빛 2048'])if(!order.includes(g))order.unshift(g);
            const rank=card=>{
                const i=order.indexOf(card.dataset.game);
                return i<0?Infinity:i;
            };
            list.sort((a,b)=>rank(a)-rank(b)).forEach(card=>view.append(card));
        }
        view.querySelector('h1').insertAdjacentHTML('afterend','<p class="orderHint">카드를 꾹 누르고 위아래로 끌어 순서를 바꿔요.</p>');
    }
    function finish(save=false){
        if(!drag)return;
        const d=drag;
        drag=null;
        clearTimeout(d.timer);
        if(!d.active)return;
        cancelAnimationFrame(d.frame);
        d.card.classList.remove('lifted');
        d.card.style.removeProperty('transform');
        if(!d.card.isConnected)return;
        if(save){
            try{localStorage.setItem(key,JSON.stringify(cards().map(c=>c.dataset.game)))}
            catch{view.querySelector('.orderHint').textContent='순서를 저장할 수 없어요.'}
        }else view.insertBefore(d.card,d.next);
    }
    function position(){
        const {card,y,offset}=drag;
        if(view.classList.contains('tiles')){
            const list=cards(),from=list.indexOf(card),to=list.findIndex(node=>{
                if(node===card)return false;
                const r=node.getBoundingClientRect();
                return drag.x>=r.left&&drag.x<=r.right&&y>=r.top&&y<=r.bottom
            });
            if(to>from)card.before(...list.slice(from+1,to+1));
            else if(to>=0&&to<from)card.after(...list.slice(to,from));
            return
        }
        const bounds=view.getBoundingClientRect();
        const top=Math.max(bounds.top,Math.min(y-offset,bounds.bottom-card.offsetHeight));
        const bottom=top+card.offsetHeight;
        // Move neighbours so the original touch target stays connected.
        let prev=card.previousElementSibling;
        while(prev?.matches('.card')&&top<prev.getBoundingClientRect().top+prev.offsetHeight/2){
            card.after(prev);
            prev=card.previousElementSibling;
        }
        let next=card.nextElementSibling;
        while(next&&bottom>next.getBoundingClientRect().top+next.offsetHeight/2){
            card.before(next);
            next=card.nextElementSibling;
        }
        const shift=top-card.getBoundingClientRect().top+(drag.shift||0);
        drag.shift=shift;
        card.style.transform='translateY('+shift+'px)';
    }
    function tick(now){
        if(!drag||!drag.card.isConnected){finish();return}
        const edge=75;
        const velocity=Math.min(0,drag.y-edge)+Math.max(0,drag.y-innerHeight+edge);
        if(velocity&&drag.moved){
            window.scrollBy(0,velocity*Math.min(32,now-drag.last)*.012);
            position();
        }
        drag.last=now;
        drag.frame=requestAnimationFrame(tick);
    }
    function begin(e){
        if(drag){finish();return}
        blockClick=false;
        const card=e.target.closest('#view > .card[data-game]');
        if(view.classList.contains('filtered')||e.target.closest('.fav,.hallRank')||!card||screen!=='home'||(e.touches?e.touches.length!==1:e.button!==0))return;
        const p=e.touches?e.touches[0]:e;
        const d=drag={card,next:card.nextElementSibling,x:p.clientX,y:p.clientY,
            touch:!!e.touches,offset:p.clientY-card.getBoundingClientRect().top};
        d.timer=setTimeout(()=>{
            if(!card.isConnected||screen!=='home'){finish();return}
            d.active=blockClick=true;
            card.classList.add('lifted');
            d.last=performance.now();
            d.frame=requestAnimationFrame(tick);
        },430);
    }
    function move(e){
        if(!drag||drag.touch!==!!e.touches)return;
        const p=e.touches?e.touches[0]:e;
        if(!drag.active){
            if(Math.hypot(p.clientX-drag.x,p.clientY-drag.y)>9)finish();
            return;
        }
        if(e.cancelable)e.preventDefault();
        drag.moved=true;
        drag.x=p.clientX;drag.y=p.clientY;
        position();
    }
    function end(e){
        if(!drag||drag.touch!==!!e.touches)return;
        if(drag.active&&e.cancelable)e.preventDefault();
        finish(true);
    }
    document.addEventListener('touchstart',begin,{passive:true});
    document.addEventListener('touchmove',move,{passive:false});
    document.addEventListener('touchend',end,{passive:false});
    document.addEventListener('touchcancel',()=>finish());
    document.addEventListener('mousedown',begin);
    document.addEventListener('mousemove',move);
    document.addEventListener('mouseup',end);
    window.addEventListener('blur',()=>finish());
    window.addEventListener('scroll',()=>{if(drag&&!drag.active)finish()});
    document.addEventListener('contextmenu',e=>{
        if(e.target.closest('.card[data-game]'))e.preventDefault();
    });
    document.addEventListener('click',e=>{
        if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();blockClick=false}
    },true);
    return {restore};
})();
