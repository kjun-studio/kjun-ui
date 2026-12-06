import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFeedbackController} from '../packages/tokens/dist/index.js';
test('feedback requests are FIFO, typed on cancellation, and stale settlements cannot affect the next request',async()=>{
 const c=createFeedbackController();const first=c.api.confirm('first'),second=c.api.prompt({title:'second'}),third=c.api.confirm('third');
 const firstId=c.getSnapshot().current.id;assert.equal(c.getSnapshot().current.options.message,'first');
 c.settle(true);assert.equal(await first,true);assert.equal(c.getSnapshot().current.kind,'prompt');
 c.settle(false,undefined,firstId);assert.equal(c.getSnapshot().current.kind,'prompt');
 c.settle('answer');assert.equal(await second,'answer');c.settle(false);assert.equal(await third,false);assert.equal(c.getSnapshot().current,null);
});
test('disposing a scope settles every pending request and releases toast timers',async()=>{
 const c=createFeedbackController();const promises=[c.api.confirm('a'),c.api.prompt('b'),c.api.confirm('c')];
 c.api.toast.success('message',{duration:10000});c.dispose();assert.deepEqual(await Promise.all(promises),[false,null,false]);assert.deepEqual(c.getSnapshot(),{current:null,toasts:[]});
 assert.equal(await c.api.confirm('after unmount'),false);assert.equal(await c.api.prompt('after unmount'),null);
});
test('feedback controllers remain independent and a rejected confirmation advances the queue',async()=>{
 const a=createFeedbackController(),b=createFeedbackController();const promise=a.api.confirm('async');const rejected=assert.rejects(promise,/failed/);const next=a.api.prompt('next');b.api.toast.info('other',{duration:0});
 a.settle(false,new Error('failed'));await rejected;assert.equal(a.getSnapshot().current.kind,'prompt');a.dispose();assert.equal(await next,null);assert.equal(b.getSnapshot().toasts.length,1);b.dispose();
});
test('toast dismissal and persistence respect duration zero',async()=>{
 const c=createFeedbackController();const id=c.api.toast.success('persistent',{duration:0});c.api.toast.info('brief',{duration:1});await new Promise(resolve=>setTimeout(resolve,20));assert.deepEqual(c.getSnapshot().toasts.map(t=>t.id),[id]);c.api.toast.dismiss(id);assert.equal(c.getSnapshot().toasts.length,0);c.dispose();
});
test('toast defaults, capacity and hover pause follow upstream behavior',async()=>{
 const c=createFeedbackController();c.api.toast.info('info');c.api.toast.error('error');c.api.toast.warning('warning');
 assert.deepEqual(c.getSnapshot().toasts.map(t=>t.duration),[3000,0,4000]);
 c.api.toast.clearAll();for(let i=0;i<5;i++)c.api.toast.info(String(i),{duration:0});assert.equal(c.getSnapshot().toasts.length,5);assert.deepEqual(c.getSnapshot().toasts.map(t=>!!t.hidden),[true,true,false,false,false]);
 c.api.toast.clearAll();const id=c.api.toast.info('pause',{duration:40});c.pauseToast(id);await new Promise(resolve=>setTimeout(resolve,65));assert.equal(c.getSnapshot().toasts.length,1);c.resumeToast(id);await new Promise(resolve=>setTimeout(resolve,65));assert.equal(c.getSnapshot().toasts.length,0);c.dispose();
});
test('toast resumes only when every interaction owner releases its pause',()=>{
 const c=createFeedbackController();
 const id=c.api.toast.info('message',{duration:60000});
 const hover=Symbol('hover'),focus=Symbol('focus'),otherView=Symbol('focus');
 const paused=()=>c.getSnapshot().toasts[0].paused;
 c.pauseToast(id,focus);c.pauseToast(id,hover);c.resumeToast(id,hover);
 assert.equal(paused(),true,'leaving hover must preserve keyboard focus');
 c.resumeToast(id,'unknown');assert.equal(paused(),true);
 c.pauseToast(id,otherView);c.resumeToast(id,focus);
 assert.equal(paused(),true,'unmounting one view cannot release another view');
 c.pauseToast(id,otherView);c.resumeToast(id,otherView);
 assert.equal(paused(),false,'repeated focus events do not require extra releases');
 c.pauseToast(id,hover);c.api.toast.dismiss(id);c.resumeToast(id,hover);
 assert.deepEqual(c.getSnapshot().toasts,[]);
 c.dispose();
});

test('an external controller survives provider remounts and shows requests made while no provider is attached', async () => {
  const { createKjunFeedback, feedbackControllerOf } = await import('../packages/tokens/dist/index.js');
  const previous = process.env.NODE_ENV; process.env.NODE_ENV = 'development';
  const warn = console.warn, warnings = []; console.warn = message => warnings.push(String(message));
  try {
    const feedback = createKjunFeedback();
    const controller = feedbackControllerOf(feedback);
    const answer = feedback.confirm('before mount');
    assert.equal(controller.getSnapshot().current.options.message, 'before mount');
    await Promise.resolve();
    assert.equal(warnings.filter(w => /no KjunFeedbackProvider/.test(w)).length, 1);
    const detach = controller.attach();
    detach();
    const again = controller.attach();
    controller.settle(true);
    assert.equal(await answer, true);
    feedback.toast.info('after remount', { duration: 0 });
    assert.equal(controller.getSnapshot().toasts.length, 1);
    const second = controller.attach();
    assert.equal(warnings.filter(w => /more than one KjunFeedbackProvider/.test(w)).length, 1);
    second(); again();
  } finally { console.warn = warn; process.env.NODE_ENV = previous; }
});

test('a request made just before the provider attaches in the same task does not warn, and provider-made controllers never warn', async () => {
  const { createKjunFeedback, feedbackControllerOf, createFeedbackController } = await import('../packages/tokens/dist/index.js');
  const previous = process.env.NODE_ENV; process.env.NODE_ENV = 'development';
  const warn = console.warn, warnings = []; console.warn = message => warnings.push(String(message));
  try {
    // React runs a child's mount effect before the Provider's attach effect in the same flush.
    const feedback = createKjunFeedback(), controller = feedbackControllerOf(feedback);
    feedback.toast.info('from a child effect', { duration: 0 });
    const detach = controller.attach();
    await Promise.resolve(); await Promise.resolve();
    const owned = createFeedbackController();
    owned.api.toast.info('owned, not yet attached', { duration: 0 });
    await Promise.resolve(); await Promise.resolve();
    assert.deepEqual(warnings.filter(w => /no KjunFeedbackProvider/.test(w)), []);
    detach(); owned.dispose();
  } finally { console.warn = warn; process.env.NODE_ENV = previous; }
});

test('toasts made while no provider is attached wait with their full duration', async () => {
  const { createKjunFeedback, feedbackControllerOf } = await import('../packages/tokens/dist/index.js');
  const warn = console.warn; console.warn = () => {};
  try {
    const feedback = createKjunFeedback(), controller = feedbackControllerOf(feedback);
    feedback.toast.error('session expired', { duration: 40 });
    await new Promise(r => setTimeout(r, 80));
    assert.equal(controller.getSnapshot().toasts.length, 1, 'still waiting for a provider');
    assert.equal(controller.getSnapshot().toasts[0].remaining, 40);
    const detach = controller.attach();
    assert.equal(controller.getSnapshot().toasts[0].paused, false);
    await new Promise(r => setTimeout(r, 80));
    assert.equal(controller.getSnapshot().toasts.length, 0, 'runs its timer once shown');
    detach();
  } finally { console.warn = warn; }
});

test('toasts beyond the limit wait behind the shown ones with their time paused, and come forward as room frees up',async()=>{
 const c=createFeedbackController();const error=c.api.toast.error('lasting');c.api.toast.info('first',{duration:200});c.api.toast.info('second');c.api.toast.success('third');
 const shown=()=>c.getSnapshot().toasts.filter(t=>!t.hidden).map(t=>t.message);
 // Danger is shown first, so the oldest info waits instead of the error.
 assert.deepEqual(shown(),['lasting','second','third']);assert.equal(c.getSnapshot().toasts[0].id,error);
 c.api.toast.info('fourth',{duration:30});assert.deepEqual(shown(),['lasting','third','fourth']);
 const waiting=c.getSnapshot().toasts.find(t=>t.message==='first');assert.equal(waiting.paused,true);
 await new Promise(resolve=>setTimeout(resolve,60));
 assert.deepEqual(c.getSnapshot().toasts.map(t=>t.message),['lasting','first','second','third'],'a waiting toast keeps its time; the shown fourth expired');
 c.api.toast.success('compact',{compact:true});assert.equal(c.getSnapshot().toasts.at(-1).compact,true);assert.equal('showProgress' in c.getSnapshot().toasts.at(-1),false);c.dispose();
});
test('alert resolves with nothing however it closes, and queues like confirm and prompt',async()=>{
 const c=createFeedbackController();const first=c.api.alert('saved'),second=c.api.alert({title:'t',message:'m'});
 assert.equal(c.getSnapshot().current.kind,'alert');assert.equal(c.getSnapshot().current.options.message,'saved');
 c.settle(true);assert.equal(await first,undefined);c.settle(false);assert.equal(await second,undefined);
 const third=c.api.alert('gone');c.dispose();assert.equal(await third,undefined);assert.equal(await c.api.alert('after'),undefined);
});
test('an aborted signal ends the request as cancelled, whether it is shown, queued or already aborted',async()=>{
 const c=createFeedbackController();const a=new AbortController(),b=new AbortController();
 const shown=c.api.confirm({message:'shown',signal:a.signal}),queued=c.api.prompt({message:'queued',signal:b.signal}),last=c.api.alert({message:'last',signal:b.signal});
 b.abort();assert.equal(await queued,null);assert.equal(await last,undefined);assert.equal(c.getSnapshot().current.options.message,'shown');
 a.abort();assert.equal(await shown,false);assert.equal(c.getSnapshot().current,null);
 assert.equal(await c.api.confirm({signal:AbortSignal.abort()}),false);assert.equal(c.getSnapshot().current,null);
 // A settled request ignores a later abort, and the next request is untouched.
 const d=new AbortController();const done=c.api.confirm({signal:d.signal});const next=c.api.confirm('next');c.settle(true);assert.equal(await done,true);d.abort();
 assert.equal(c.getSnapshot().current.options.message,'next');c.settle(true);assert.equal(await next,true);c.dispose();
});
