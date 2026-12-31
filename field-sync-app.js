
/* ---- FloraDex adapter for the shared login ---- */
(function(){
  const APP = "floradex";
  const splitEntry = (e)=>{ const data = Object.assign({}, e); const photos = {}; if(typeof data.thumb==="string" && data.thumb.startsWith("data:")){ photos.thumb = data.thumb; delete data.thumb; } return {data, photos}; };
  const joinEntry = (data, photos)=>{ const e = Object.assign({}, data); if(photos && photos.thumb) e.thumb = photos.thumb; return e; };
  const bornOf = (id)=>{ const n = parseInt(String(id).slice(0,8), 36); return (n > 1577836800000 && n < 4102444800000) ? n : undefined; };
  const lsJSON = (k, d)=>{ try{ const v = JSON.parse(localStorage.getItem(k)); return v==null ? d : v; }catch(e){ return d; } };
  const adapter = {
    app: APP,
    sharedOddities: true,
    async readLocal(){
      const out = [];
      getLog().forEach(e=>{ if(!e || !e.id) return; const s = splitEntry(e); out.push({ kind:"find", record_id:String(e.id), data:s.data, photos:s.photos, born: bornOf(e.id) }); });
      const prep = lsJSON(PREP_KEY, null); if(prep && typeof prep==="object" && Object.keys(prep).length) out.push({ kind:"setting", record_id:"prep", data:{ value: prep } });
      const theme = localStorage.getItem(APP_CONFIG.storageKey + "-theme");
      if(theme) out.push({ kind:"setting", record_id:"theme", data:{ value: theme } });
      if(window.FieldTextSize) window.FieldTextSize.readLocal().forEach(r=>out.push(r));
      if(window.FieldFontStyle) window.FieldFontStyle.readLocal().forEach(r=>out.push(r));
      if(window.FieldLook) window.FieldLook.readLocal().forEach(r=>out.push(r));
      return out;
    },
    async applyRemote(changes){
      let log = getLog();
      changes.forEach(c=>{
        if(c.kind==="find"){
          const i = log.findIndex(e=>e && String(e.id)===c.record_id);
          if(c.deleted){ if(i>=0) log.splice(i,1); return; }
          const e = joinEntry(c.data, c.photos); e.id = c.record_id;
          if(i>=0) log[i] = e; else log.push(e);
        } else if(c.kind==="setting"){
          if(c.record_id==="font-style"){ if(window.FieldFontStyle) window.FieldFontStyle.applyRemote(c); }
          else if(c.record_id==="text-size"){ if(window.FieldTextSize) window.FieldTextSize.applyRemote(c); }
          else if(c.record_id==="theme"){
            if(c.deleted) return;
            const v = c.data && c.data.value; if(v){ try{ localStorage.setItem(APP_CONFIG.storageKey + "-theme", v); document.documentElement.setAttribute("data-theme", v); }catch(e){} }
          }
          else if(c.record_id==="look"){ if(window.FieldLook) window.FieldLook.applyRemote(c); }
          else if(c.record_id==="prep" && !c.deleted && c.data && c.data.value){ const cur = lsJSON(PREP_KEY, {}); save(PREP_KEY, Object.assign({}, cur, c.data.value)); }
        }
      });
      if(!save(LOG_KEY, log)) throw new Error("Could not save synced finds on this device. Its storage may be full.");
    },
    openSettings(){ showView("settings"); },
    async replaceAll(records){
      // Used only when switching this device to a different account; a backup copy is saved first by the sync engine.
      save(LOG_KEY, []);
    },
    afterApply(){ try{ if(window.FindView) window.FindView.changed(); }catch(e){} try{ renderLog(); }catch(e){} try{ renderJournal(); }catch(e){} try{ renderGuide(); }catch(e){} try{ renderPrep(); }catch(e){} try{ renderMarkers(false); }catch(e){} }
  };
  const css = document.createElement("style");
  css.textContent = ".fgs{margin-top:14px}.fgs-h{font-family:var(--fhead,inherit);color:var(--red,#9e2b3a);margin:0 0 6px;font-size:1.05em}.fgs-note{font-size:.92em;margin:6px 0}.fgs-small{font-size:.82em;opacity:.85}.fgs-notice{font-weight:bold}.fgs-l{display:block;margin:8px 0 2px;font-size:.92em}.fgs-i{display:block;width:100%;box-sizing:border-box;margin-top:3px;padding:8px;border:1px solid var(--line,#8f9c72);border-radius:8px;background:var(--panel,#fffdf6);color:inherit;font:inherit}.fgs-brow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.fgs-btn{font:inherit;font-size:.92em;padding:7px 14px;border-radius:999px;border:1.5px solid var(--red,#9e2b3a);background:var(--red,#9e2b3a);color:#fff8ee;cursor:pointer}.fgs-btn.alt{background:transparent;color:var(--red,#9e2b3a)}.fgs-link{font:italic inherit;font-size:.88em;background:none;border:0;text-decoration:underline;color:inherit;cursor:pointer;padding:6px}.fgs-choice{margin-top:10px;padding:8px 10px;border:1px dashed var(--line,#8f9c72);border-radius:10px}";
  document.head.appendChild(css);
  const sync = FieldSync.createSync(adapter);
  const host = document.getElementById("fgsCard");
  sync.mount(host, "journal");
  sync.start();
  window.__fieldSync = sync;
})();
