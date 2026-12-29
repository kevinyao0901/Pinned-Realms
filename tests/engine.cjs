module.exports=(html,en)=>{
 const id=en?'en':'zh'
 const body=html.split('<script id="game-'+id+'">')[1].split('</script>')[0].trim()
 const guard='if(modelWars.language==="'+id+'"){'
 if(!body.startsWith(guard)||!body.endsWith('}')) throw Error('Missing locale guard')
 return body.slice(guard.length,-1)
}
