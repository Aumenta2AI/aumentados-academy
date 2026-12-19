const {chromium}=require('playwright');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'academy-content-'));
 const base='http://127.0.0.1:18004';
 const server=spawn('python3',['server.py','--port','18004'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,ACADEMY_DATA_DIR:dir}});
 let browser;
 try {
  for(let i=0;i<50;i++){try{if((await fetch(base+'/api/health')).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  const image=path.join(dir,'cover.png');fs.writeFileSync(image,Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
  browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);await page.locator('#access-switch').getByRole('link',{name:'Administración',exact:true}).click();
  await page.getByRole('button',{name:'Configurar primer administrador',exact:true}).click();
  await page.locator('#auth-name').fill('Equipo Academy');await page.locator('#auth-email').fill('owner@example.test');await page.locator('#auth-password').fill('test-password-1234');await page.locator('#setup-code').fill(fs.readFileSync(path.join(dir,'setup-code.txt'),'utf8'));
  await page.locator('#auth-form button[type=submit]').click();await page.locator('#modal').waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Nueva carpeta',exact:true}).click();await page.locator('#module-title').fill('Carpeta con portada');await page.locator('#module-description').fill('Material para estudiantes');await page.locator('#module-cover').setInputFiles(image);await page.getByRole('button',{name:'Guardar carpeta',exact:true}).click();await page.locator('#modal').waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Nueva página o lección',exact:true}).click();await page.locator('#lesson-name').fill('Guía visual publicada');await page.locator('[data-block-text]').first().fill('Bienvenidos a la guía');await page.locator('[data-add-block=image]').click();await page.locator('[data-block-image]').setInputFiles(image);await page.locator('.image-block-upload img').waitFor();await page.locator('.image-block-upload [data-block-text]').fill('Un ejemplo visual');await page.locator('#lesson-published').check();await page.locator('#save-lesson').click();await page.locator('#modal').waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Nueva página o lección',exact:true}).click();await page.locator('#lesson-name').fill('Borrador secreto');await page.locator('[data-block-text]').first().fill('No se publica todavía');await page.locator('#save-lesson').click();await page.locator('#modal').waitFor({state:'hidden'});
  await page.locator('#access-switch').getByRole('link',{name:'Ver como estudiante'}).click();await page.locator('.folder-cover').waitFor();await page.reload();await page.locator('.folder-cover').waitFor();assert.equal(await page.getByRole('link',{name:'Contenido',exact:true}).count(),0);
  await page.getByRole('heading',{name:'Carpeta con portada',exact:true}).click();assert.equal(await page.getByRole('heading',{name:'Borrador secreto',exact:true}).count(),0);assert.equal(await page.getByRole('link',{name:'Organizar este módulo'}).count(),0);
  await page.getByRole('heading',{name:'Guía visual publicada',exact:true}).click();await page.locator('.document-image img').waitFor();assert(await page.locator('.document-image img').evaluate(i=>i.complete&&i.naturalWidth>0));
  fs.mkdirSync('test-results',{recursive:true});await page.screenshot({path:'test-results/student-content.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile overflow');
  await page.locator('#access-switch').getByRole('link',{name:'Administración',exact:true}).click();await page.getByRole('link',{name:'Borrador secreto',exact:true}).waitFor();await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:'test-results/admin-content.png',fullPage:true});
  const student=await browser.newPage();await student.goto(base+'/#student');await student.setViewportSize({width:390,height:844});await student.getByRole('button',{name:'Entrar como estudiante',exact:true}).click();await student.getByRole('heading',{name:'Acceso de estudiante',exact:true}).waitFor();await student.locator('#auth-register').click();await student.locator('#auth-name').fill('Alumno');await student.locator('#auth-email').fill('student@example.test');await student.locator('#auth-password').fill('test-password-5678');await student.locator('#auth-form button[type=submit]').click();await student.locator('#modal').waitFor({state:'hidden'});await student.locator('#access-switch').getByRole('link',{name:'Administración',exact:true}).click();await student.getByRole('heading',{name:'Tu cuenta tiene perfil de estudiante'}).waitFor();assert.equal(await student.getByRole('button',{name:'Nueva carpeta',exact:true}).count(),0);
  const adminGuest=await browser.newPage();await adminGuest.goto(base+'/#admin');await adminGuest.getByRole('button',{name:'Entrar a administración',exact:true}).click();await adminGuest.getByRole('heading',{name:'Acceso de administración',exact:true}).waitFor();assert.equal(await adminGuest.locator('#auth-register').count(),0);assert.deepEqual(errors,[]);console.log('PASS: administrator entry, folder/cover upload, text/image publication, private drafts, student preview, return to admin, mobile layout, student account cannot edit.');
 } finally {await browser?.close();server.kill();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
