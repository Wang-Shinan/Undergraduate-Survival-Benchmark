let parser
function renderQuestion(raw){
 const node=document.getElementById('question')
 node.style.whiteSpace='pre-wrap'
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
 parser.renderer.rules.math=(tokens,n)=>{
  const {content,blockMath}=tokens[n]
  // Keep each matrix intact when a display contains several equations.
  const math=blockMath && content.includes('\\qquad')
   ? '\\begin{gathered}'+content.replaceAll('\\qquad','\\\\')+'\\end{gathered}'
   : content
  return katex.renderToString(math,{displayMode:blockMath,throwOnError:false,trust:false})
 }
 }
 node.innerHTML=parser.render(raw)
 node.style.whiteSpace='normal'
 }catch{node.textContent=raw}
}
