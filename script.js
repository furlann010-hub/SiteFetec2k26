const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const cursor = $('.cursor-glow');
window.addEventListener('pointermove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting) e.target.classList.add('visible'); });
},{threshold:.12});
$$('.reveal').forEach(el=>observer.observe(el));

$$('[data-count]').forEach(el=>{
  const target=+el.dataset.count;
  const start=performance.now();
  const run=t=>{
    const p=Math.min((t-start)/1100,1);
    el.textContent=Math.floor((1-Math.pow(1-p,3))*target);
    if(p<1) requestAnimationFrame(run);
  };
  new IntersectionObserver(es=>{if(es[0].isIntersecting){requestAnimationFrame(run);es[0].target.dataset.done=1}} ,{threshold:1}).observe(el);
});

$$('.tilt').forEach(card=>{
  card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(700px) rotateX(${-y*5}deg) rotateY(${x*6}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave',()=>card.style.transform='');
});

$('#themeBtn').onclick=()=>{
  document.body.classList.toggle('light');
  $('#themeBtn').textContent=document.body.classList.contains('light')?'☾':'☼';
};

function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2400);
}
$('#missionBtn').onclick=()=>{document.querySelector('#jogos').scrollIntoView({behavior:'smooth'});toast('Missão iniciada. Boa sorte, agente sustentável!');};

$('#simulateBtn').onclick=()=>{
  const score=$('#ecoScore'), co2=$('#co2'), status=$('#dashStatus');
  let n=78;
  const timer=setInterval(()=>{
    n++;
    score.textContent=n;
    co2.textContent=(2480+(n-78)*42).toLocaleString('pt-BR')+' kg';
    if(n>=92){clearInterval(timer);status.textContent='OPTIMIZED';toast('Simulação otimizada com sucesso!');}
  },55);
};

const answers={
  'água':'Uma boa estratégia é reduzir desperdícios: torneiras econômicas, reuso de água e sensores para detectar vazamentos. Uma cidade inteligente pode monitorar tudo isso em tempo real.',
  'eletrônicos':'Eletrônicos não devem ir para o lixo comum. O ideal é encaminhá-los a pontos de coleta ou logística reversa, onde podem ser desmontados e ter materiais reaproveitados.',
  'cidades':'Uma cidade inteligente usa dados e tecnologia para melhorar mobilidade, energia, água, resíduos e segurança, buscando mais eficiência e qualidade de vida.',
  'default':'Tecnologia pode ajudar o planeta quando é usada para medir, prever e reduzir desperdícios. O primeiro passo é transformar um problema ambiental em um problema que possa ser medido.'
};
function aiReply(q){
  q=q.toLowerCase();
  if(q.includes('água')||q.includes('econom')) return answers.água;
  if(q.includes('eletr')||q.includes('lixo')) return answers.eletrônicos;
  if(q.includes('cidade')||q.includes('urb')) return answers.cidades;
  return answers.default;
}
function sendChat(q){
  if(!q.trim()) return;
  const box=$('#chatMessages'), user=document.createElement('div'), bot=document.createElement('div');
  user.className='user-msg'; user.textContent=q; box.appendChild(user);
  bot.className='bot'; bot.textContent='Analisando...'; box.appendChild(bot); box.scrollTop=box.scrollHeight;
  setTimeout(()=>{bot.textContent=aiReply(q);box.scrollTop=box.scrollHeight},550);
}
$('#chatForm').onsubmit=e=>{e.preventDefault();sendChat($('#chatInput').value);$('#chatInput').value=''};
$$('.quick button').forEach(b=>b.onclick=()=>sendChat(b.dataset.q));

const scenarios=[
 {title:'Como sua cidade vai gerar energia?',text:'A demanda energética cresceu. Escolha uma solução de longo prazo.',choices:[['Expandir solar + armazenamento','Boa escolha: baixa emissão e geração distribuída.','+8'],['Aumentar geradores fósseis','Funciona no curto prazo, mas aumenta emissões.','-7'],['Ignorar a demanda','A cidade perde estabilidade energética.','-4']]},
 {title:'Como reduzir o lixo urbano?',text:'A quantidade de resíduos está aumentando. Qual estratégia faz mais sentido?',choices:[['Coleta seletiva inteligente','Sensores e separação melhoram a eficiência da reciclagem.','+9'],['Enviar tudo ao aterro','Resolve o volume, mas perde materiais valiosos.','-5'],['Queimar sem controle','Pode gerar energia, mas aumenta impactos ambientais.','-4']]},
 {title:'Como melhorar a mobilidade?',text:'As ruas estão congestionadas. Você precisa reduzir emissões e tempo de viagem.',choices:[['Transporte elétrico + ciclovias','Menos emissões e mais alternativas de deslocamento.','+8'],['Mais carros individuais','Aumenta congestionamento e consumo energético.','-6'],['Não mudar nada','O problema tende a crescer.','-3']]}
];
let round=0,gameScore=0;
function renderGame(){
  const s=scenarios[round];
  $('#roundText').textContent=`DECISÃO ${round+1} / ${scenarios.length}`;
  $('#gameProgress').style.width=((round+1)/scenarios.length*100)+'%';
  $('#scenarioTitle').textContent=s.title; $('#scenarioText').textContent=s.text; $('#gameResult').textContent='';
  const c=$('#choices');c.innerHTML='';
  s.choices.forEach(([text,desc,pts])=>{
    const b=document.createElement('button');b.className='choice';b.textContent=text;
    b.onclick=()=>{
      gameScore+=parseInt(pts);
      $('#gameResult').textContent=desc;
      $$('.choice').forEach(x=>x.disabled=true);
      setTimeout(()=>{
        round++;
        if(round<scenarios.length) renderGame();
        else{
          $('#scenarioTitle').textContent=gameScore>=15?'Cidade salva. 🌱':'A cidade precisa de mais uma tentativa.';
          $('#scenarioText').textContent=`Eco Score final: ${Math.max(0,gameScore+70)}`;
          c.innerHTML='<button class="btn btn-primary" id="restartGame">Jogar novamente ↻</button>';
          $('#restartGame').onclick=()=>{round=0;gameScore=0;renderGame()};
          toast(gameScore>=15?'Missão concluída!':'Quase lá. Tente novamente!');
        }
      },1100);
    };
    c.appendChild(b);
  });
}
renderGame();

const quiz=[
 ['Qual destes materiais costuma ser reciclável?', ['Papel limpo','Guardanapo usado','Espelho quebrado','Resíduo hospitalar'],0],
 ['O que é logística reversa?', ['Produzir mais rápido','Retornar produtos e materiais para reaproveitamento ou destinação adequada','Transportar pessoas','Economizar energia'],1],
 ['Qual fonte é renovável?', ['Carvão','Petróleo','Solar','Gás natural'],2],
 ['O que sensores podem fazer em uma cidade inteligente?', ['Medir e transmitir dados úteis','Substituir todas as pessoas','Eliminar a necessidade de energia','Criar plástico'],0],
 ['Qual atitude ajuda a reduzir desperdício de água?', ['Deixar vazamentos','Reutilizar água quando possível','Aumentar o tempo de banho','Lavar calçada com mangueira'],1]
];
let qi=0, qscore=0;
function renderQuiz(){
  if(qi>=quiz.length){
    $('#quizQuestion').textContent=`Resultado: ${qscore}/${quiz.length}`;
    $('#quizOptions').innerHTML=`<button class="quiz-option" id="restartQuiz">↻ Fazer novamente</button>`;
    $('#quizFeedback').textContent=qscore>=4?'Excelente. Você está pronto para o futuro!':'Bom começo. Conhecimento também é uma forma de impacto.';
    $('#restartQuiz').onclick=()=>{qi=0;qscore=0;renderQuiz()};
    return;
  }
  const [q,opts,correct]=quiz[qi];
  $('#quizCount').textContent=`0${qi+1} / 0${quiz.length}`;
  $('#quizScore').textContent=`${qscore} pts`;
  $('#quizProgress').style.width=((qi+1)/quiz.length*100)+'%';
  $('#quizQuestion').textContent=q; $('#quizFeedback').textContent='';
  const box=$('#quizOptions');box.innerHTML='';
  opts.forEach((o,i)=>{
    const b=document.createElement('button');b.className='quiz-option';b.textContent=o;
    b.onclick=()=>{
      $$('.quiz-option').forEach(x=>x.disabled=true);
      if(i===correct){b.classList.add('correct');qscore++;$('#quizFeedback').textContent='✓ Resposta correta.'}
      else{b.classList.add('wrong');$('#quizFeedback').textContent=`A resposta correta é: ${opts[correct]}`}
      $('#quizScore').textContent=`${qscore} pts`;
      setTimeout(()=>{qi++;renderQuiz()},900);
    };
    box.appendChild(b);
  });
}
renderQuiz();

$$('.pillar-card').forEach(card=>card.querySelector('.learn-btn').onclick=()=>toast(`${card.querySelector('h3').innerText.replace('\n',' ')} · módulo exploratório selecionado`));

document.addEventListener('keydown',e=>{
  if(e.key==='Escape') toast('Nexus: sessão mantida.');
});
