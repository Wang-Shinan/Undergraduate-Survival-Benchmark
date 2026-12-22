// Enrich legacy plain-text prompts only for display.
const reading = [
 [[1],'MIT 18.06SC · Least squares','https://www.ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/pages/least-squares-determinants-and-eigenvalues/projection-matrices-and-least-squares/'],
 [[2],'MIT 18.05 · Problem Set 6','https://live.ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_pset06.pdf'],
 [[7],'MIT 18.02SC · Problem Set 5','https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/870f3d3f4063d3ac8513be605c29da14_MIT18_02SC_pset5.pdf'],
 [[21],'MIT 18.06 · Problem Set 10, Q4 (solutions)','https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/e6ea5d4104066f874afe1c34e06b8268_MIT18_06S10_pset10_s10_sol.pdf#page=5'],
 [[4,6],'UC Berkeley CS 188 · Project 3','https://inst.eecs.berkeley.edu/~cs188/sp26/projects/proj3/'],
 [[5,6],'UC Berkeley CS 188 · Textbook §5.3','https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mfl.html'],
 [[13,14,19,20],'Stanford CS231n · Assignment 2','https://cs231n.github.io/assignments2026/assignment2/'],
 [[8,11],'Stanford CS231n · Assignment 3','https://cs231n.github.io/assignments2017/assignment3/'],
 [[22,23,24],'Stanford CS229 · Lecture notes','https://cs229.stanford.edu/main_notes.pdf']
]
function legacy(s){
 if(/[$`]|\\[([\]]/.test(s))return s
 const rules=[
 [/x=torch\.tensor\(\[1\.,-2\.\],requires_grad=True\)|\(x\*\*2\)\.sum\(\)|backward\(\)|x\.grad|X-X\.mean\(axis=1\)|X=\[\[.*?\]\]|BCEWithLogitsLoss|train_loader|val_loader|\[B[^\]]*\]|\[3,5,8\]|lengths\b/g,m=>'`'+m+'`'],
 [/h_t=0.5h_\{t-1\}\+2x_t|hₜ = 0.5hₜ₋₁ \+ 2xₜ/g,()=>'$h_t=0.5h_{t-1}+2x_t$'],
 [/h_t=tanh\(w h_\{t-1\}\+x_t\)|hₜ=tanh\(w hₜ₋₁\+xₜ\)/g,()=>'$h_t=\\tanh(w h_{t-1}+x_t)$'],
 [/h_t=A h_\{t-1\}|hₜ=A hₜ₋₁/g,()=>'$h_t=A h_{t-1}$'],
 [/y_t=3h_t|yₜ = 3hₜ/g,()=>'$y_t=3h_t$'],
 [/T\(n\)=7T\(n\/2\)\+Θ\(n²\)/g,()=>'$T(n)=7T(n/2)+\\Theta(n^2)$'],
 [/L=2f₁[-−]f₂\+3f₃/g,()=>'$L=2f_1-f_2+3f_3$'],
 [/f\(x,y\)=x²y\+sin\(y\)|f\(x,y\)=\(xy,x²\+y,sin y\)|f\(x,y\)=x²\+4xy\+y²|p=σ\(wx\+b\)|w=b=0|AᵀA|h₀=\(0,1\)ᵀ|x₁=x₂=0|h_0=[04]|[hxy][₀₁₂]|g[⁵¹]⁷?|n−1|Q\(s,a\)=2|V\([AB]\)=\d|x *= *\(1,2,3\)|y *= *2x|\([-−0-9.]+,[-−0-9.]+\)|\[0,1\]|\(1\+3t,4t\)/g,m=>'$'+m.replaceAll('²','^2').replaceAll('ᵀ','^{\\mathsf T}').replace('sin','\\sin ').replace('σ','\\sigma ').replaceAll('−','-').replace('⁵','^5').replace('¹⁷','^{17}').replace(/[₀₁₂]/g,d=>'_'+'₀₁₂'.indexOf(d))+'$']
 ]
 for(const [pat,repl] of rules)s=s.replace(pat,repl)
 return s
}
let parser
function renderQuestion(raw,id,target="question"){
 const node=document.getElementById(target),refs=document.getElementById('reading')
 refs.replaceChildren()
 for(const [ids,title,url] of reading)if(ids.includes(id)){
  if(!refs.childNodes.length)refs.append(document.documentElement.lang==='en'?'Related coursework · USB original prompt':'相关课程资料 · 本题由 USB 自编')
  const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=title+' ↗';refs.append(link)
 }
 node.textContent=raw
 if(!window.markdownit||!window.katex)return
 try{
 if(!parser){
 parser=markdownit({html:false,breaks:true})
 parser.inline.ruler.before('escape','math',(state,silent)=>{
  const start=state.pos,src=state.src
  const pair=[['$$','$$'],['\\[','\\]'],['\\(','\\)'],['$','$']].find(p=>src.startsWith(p[0],start))
  if(!pair)return false
  const from=start+pair[0].length
  let end=src.indexOf(pair[1],from)
  while(end>=0&&src[end-1]==='\\')end=src.indexOf(pair[1],end+1)
  if(end<=from||end>=state.posMax)return false
  if(!silent){
   const token=state.push('math','',0)
   token.content=src.slice(from,end);token.blockMath=['$$','\\['].includes(pair[0])
  }
  state.pos=end+pair[1].length;return true
 })
 parser.renderer.rules.math=(tokens,n)=>katex.renderToString(tokens[n].content,{displayMode:tokens[n].blockMath,throwOnError:false,trust:false})
 }
 node.innerHTML=parser.render(legacy(raw))
 }catch{node.textContent=raw}
}
