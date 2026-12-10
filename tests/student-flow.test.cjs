const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const handlers={},subjectButton={disabled:false},nameButton={disabled:false};
const elements={
 'subject-form':{querySelector:()=>subjectButton,addEventListener:(_,fn)=>handlers.subject=fn},
 'name-form':{querySelector:()=>nameButton,addEventListener:(_,fn)=>handlers.name=fn,elements:{firstName:{value:''},lastName:{value:''},grade:{value:''}}},
 'student-first-name':{value:''},'student-last-name':{value:''},'student-setup-feedback':{textContent:''},
 'subject-selection-summary':{textContent:'',focus(){}},
 'name-screen':{classList:{contains:()=>screen==='name-screen'}}
};
let screen='subject-screen',profile=null,results=0,fetchProfile=async()=>profile;
const user={uid:'student'},context={selectedSubjects:[],studentName:'',window:{currentUser:user,getStudentProfile:()=>fetchProfile(),saveStudentProfile:async data=>(profile={...data})},document:{getElementById:id=>elements[id],querySelectorAll:()=>[{value:'Biology I & II'},{value:'Algebra I & II'}]},showScreen:id=>screen=id,displayTutors:async()=>{results++;screen='results-screen';}};
const source=fs.readFileSync(require('path').join(__dirname,'..','script.js'),'utf8');vm.runInNewContext(source.slice(source.indexOf('function studentProfileComplete('),source.indexOf('\n\nfunction getAvatar(')),context);
const event=form=>({preventDefault(){},currentTarget:elements[form]});
(async()=>{
 await handlers.subject(event('subject-form'));assert.equal(screen,'name-screen');assert.equal(results,0);
 elements['name-form'].elements.firstName.value='Jordan Alex';elements['name-form'].elements.lastName.value='De la Cruz';elements['name-form'].elements.grade.value='11';
 await handlers.name(event('name-form'));assert.equal(results,1);assert.equal(profile.lastName,'De la Cruz');assert.equal(profile.grade,'11');
 screen='subject-screen';await handlers.subject(event('subject-form'));assert.equal(screen,'results-screen');assert.equal(results,2,'saved profile skips setup on later searches');
 profile={firstName:'Updated',lastName:'Student',grade:'12'};screen='subject-screen';await handlers.subject(event('subject-form'));assert.equal(context.studentName,'Updated','search uses current saved profile edits');
 fetchProfile=async()=>{throw Error('offline');};screen='subject-screen';await handlers.subject(event('subject-form'));assert.equal(screen,'subject-screen');assert.equal(subjectButton.disabled,false);assert.match(elements['subject-selection-summary'].textContent,/try.*again/);
 let resolve;fetchProfile=()=>new Promise(done=>resolve=done);const pending=handlers.subject(event('subject-form'));context.window.currentUser={uid:'another'};resolve(profile);await pending;assert.equal(results,3,'an account switch cannot redirect using another account’s details');
 assert.equal(context.studentProfileComplete({firstName:' ',lastName:'Student',grade:'11'}),false);
 assert.equal(context.studentProfileComplete({firstName:'Jordan',lastName:'Student',grade:'7'}),false);
 console.log('PASS: one-time setup, saved-profile bypass, compound names, grade persistence, profile edits, retry behavior and account-switch protection.');
})().catch(error=>{console.error(error);process.exitCode=1;});
