import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
export function assertBulkLayout(root){
  const card=root.querySelector('[data-mlgm-bulk="coins"]');assert(card,'Coins card must be visible.');
  const labels=[...card.querySelectorAll('.gm-bulk-coin-fields > label')];assert(labels.length===5,'All five denomination controls must be present.');
  for(const label of labels){
    const stepper=label.querySelector('.ml-stepper'),input=stepper.querySelector('input'),up=stepper.querySelector('[data-step="up"]');
    const frame=stepper.getBoundingClientRect(),field=input.getBoundingClientRect(),arrow=up.getBoundingClientRect(),bounds=label.getBoundingClientRect();
    assert(frame.right<=bounds.right+1,'A coin stepper must fit inside its denomination field.');
    assert(field.right<=arrow.left+1,'Coin inputs and increment arrows must not overlap.');
    assert(arrow.right<=frame.right+1,'Coin arrows must fit inside the stepper.');
  }
  for(let i=1;i<labels.length;i++){
    const previous=labels[i-1].querySelector('.ml-stepper').getBoundingClientRect(),next=labels[i].querySelector('.ml-stepper').getBoundingClientRect();
    if(Math.abs(previous.top-next.top)<2)assert(next.left-previous.right>=6,'Adjacent denomination controls need visible padding.');
  }
  for(const [key,target,action]of [['inspiration','bulkInspirationScope','bulkInspirationAction'],['vision','bulkVisionScope','bulkVision'],['disposition','bulkDispositionScope','bulkDisposition']]){
    const section=root.querySelector(`[data-mlgm-bulk="${key}"]`),targetControl=section?.querySelector(`[name="${target}"]`),actionControl=section?.querySelector(`[name="${action}"]`);
    assert(targetControl&&actionControl,`${key} controls must be visible.`);
    assert(actionControl.getBoundingClientRect().top>=targetControl.getBoundingClientRect().bottom+4,`${key} Target and Action must occupy separate rows.`);
  }
}
