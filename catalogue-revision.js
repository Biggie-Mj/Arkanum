/* Arkanum 1.0: verified revision of the legacy control flags.
   The astral body copies the target's own game statistics; no generic creature profile exists.
   Personal data is never modified. */
function arkApplyRevision(record){
 if(record.id==='DD-481'&&record.nom==='Projection astrale'&&Array.isArray(record.controle))
  return {...record,controle:record.controle.filter(x=>x!=='Renvoi de créature à examiner')};
 return record;
}
