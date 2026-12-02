"""Uçtan uca testler (Playwright).

Kullanım:
  python tests/e2e.py            # hızlı testler (kısa senaryolar, serbest cevap, kayıt taşıma)
  python tests/e2e.py --full     # + 12 haftalık tam oyun (Scrum ve Kanban)
Ortam değişkeni CHROME ile tarayıcı yolu verilebilir.
"""
import json, os, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 8799
URL = f'http://localhost:{PORT}/index.html'
KEY = 'proje-masasi-ofis-v1'

FAKE_AI = """
window.claude={use:async n=>{ if(n==='sample'){ const f=async()=>({text:'ok'}); f.json=async(p)=>{ await new Promise(r=>setTimeout(r,30));
 if(p.includes('kendi cümleleriyle')) return {closest:1,quality:82,outcome:'Paydaşlar ayrı ayrı dinlendi.',coaching:'Etki-ilgi matrisini önceden paylaş.'};
 if(p.includes('bir sonraki cevabı')) { const m=p.match(/"who":"([a-z]+)"/); return {replies:[{who:m?m[1]:'murat',text:'Anladım, devam edelim.'}]}; }
 if(p.includes('toplantısını deneyimli')) return {score:72,found:['k1','v3','v5','b2','h1','q1'],strengths:['a'],improve:['b'],effects:{m:3},summary:'İyi.'};
 return {score:75,good:['x'],missing:['y'],effects:{k:2},reply:{subject:'Re',body:'Teşekkürler'}}; }; return f;}
 return null; }};
"""

def state(pg):
    return pg.evaluate(f"JSON.parse(localStorage.getItem('{KEY}'))")

def handle_office(pg):
    pg.evaluate("document.querySelector('[data-act=app][data-k=office]').click()")
    for sel in ['[data-act=retro]']:
        r = pg.query_selector(sel)
        if r: r.click()
    if pg.query_selector('.sbar.warn2') and not pg.query_selector('[data-act=sprint]'):
        pg.click('.sbar.warn2 [data-act=plan]')
    if pg.query_selector('[data-act=sprint]'):
        for c in pg.query_selector_all('.spi:not([disabled])'): c.check()
        pg.fill('#sgoal', 'Müşteri ilk özellikleri görür'); pg.click('[data-act=sprint]')
    for _ in range(6):
        t = pg.query_selector('[data-act=tosprint]')
        if not t: break
        t.click()
    for _ in range(10):
        pair = pg.evaluate('''()=>{const names=Object.values(window.GAME.chars).map(c=>c.n.split(' ')[0]);for(const d of document.querySelectorAll('.desk.idle')){const role=d.querySelectorAll('.tag')[0].textContent.split(' · ')[0];
          const c=[...document.querySelectorAll('.tcard:not(.dim)')].find(c=>{const t=c.querySelector('small').textContent;return t.startsWith(role)&&!names.some(n=>t.includes(n))});
          if(c)return [c.dataset.i,d.dataset.p];}return null}''')
        if not pair: break
        pg.click(f".tcard[data-i='{pair[0]}']"); pg.click(f".desk[data-p='{pair[1]}']")
    if pg.query_selector('[data-act=daily]:not([disabled])'): pg.click('[data-act=daily]')
    for _ in range(2):
        ub = pg.query_selector('[data-act=unblock]')
        if ub: ub.click()

def play(pg, ai=False, method='1', stop=99, free=False):
    for step in range(600):
        st = state(pg)
        if st.get('failed') or st.get('app') == 'end' or st['mi'] >= stop: return st
        if st.get('dlv') != st['mi']:
            handle_office(pg); pg.click('#eod'); pg.wait_for_timeout(60); continue
        pg.evaluate("document.querySelector('[data-act=app][data-k=board]').click()")
        pg.click('.tk.now'); pg.wait_for_timeout(120)
        if pg.query_selector('[data-act=join]'):
            pg.click('[data-act=join]'); pg.wait_for_timeout(150)
            pg.fill('#msg', 'Hedefleriniz ve kısıtlarınız nedir?'); pg.press('#msg', 'Enter'); pg.wait_for_timeout(300)
            pg.fill('#notes', 'Notlar'); pg.click('[data-act=endcall]'); pg.wait_for_timeout(400); pg.click('[data-act=next]')
        elif pg.query_selector('[data-act=ack]'): pg.click('[data-act=ack]')
        elif pg.query_selector('.agi'):
            for i in range(6): pg.check(f'.agi[value="{i}"]')
            pg.click('[data-act=agenda]'); pg.click('[data-act=next]')
        elif pg.query_selector('[data-act=raciok]'): pg.click('[data-act=raciok]'); pg.click('[data-act=next]')
        elif pg.query_selector('[data-act=riskok]'):
            pg.fill('[data-rk="0"][data-f=d]', 'Üretici cihaz teslimatı gecikebilir'); pg.fill('[data-rk="0"][data-f=a]', 'Alternatif tedarik')
            pg.fill('[data-rk="1"][data-f=d]', 'Operatör hat teslimi gecikebilir'); pg.fill('[data-rk="1"][data-f=a]', 'LTE yedek')
            pg.click('[data-act=riskok]'); pg.click('[data-act=next]')
        elif pg.query_selector('[data-act=procok]'):
            steps = [(2, 't', 'Ana hattaki kopmayı algıla'), (2, 'd', 'Yedek hat ayakta mı?'), (2, 't', 'Trafiği yedek hatta geçir'), (3, 't', 'NOC alarm ve ticket aç'), (4, 't', 'Operatöre arıza bildir'), (3, 'e', 'Ana hatta dönüşü doğrula')]
            for i, (l, ty, t) in enumerate(steps):
                if i >= 3: pg.click('[data-act=procadd]')
                pg.select_option(f'select[data-pk="{i}"][data-f=l]', str(l)); pg.select_option(f'select[data-pk="{i}"][data-f=ty]', ty); pg.fill(f'input[data-pk="{i}"][data-f=t]', t)
            pg.click('[data-act=procok]'); pg.click('[data-act=next]')
        elif pg.query_selector('[data-act=traceok]'):
            for u, fs in [('UAT-01', ['FR-01']), ('UAT-02', ['FR-02']), ('UAT-03', ['FR-03']), ('UAT-04', ['FR-04']), ('UAT-05', ['FR-06']), ('UAT-06', ['FR-07']), ('UAT-07', ['FR-05'])]:
                for f in fs: pg.check(f'[data-tu="{u}"][data-tf="{f}"]')
            pg.click('[data-act=traceok]'); pg.click('[data-act=next]')
        elif pg.query_selector('#draft'):
            pg.fill('#draft', pg.input_value('#draft') + '\n' + ('Detaylı içerik yazdım. ' * 12))
            for c in pg.query_selector_all('.selfc')[:4]: c.check()
            pg.click('[data-act=submitdoc]'); pg.wait_for_timeout(300); pg.click('[data-act=next]')
        elif pg.query_selector('[data-act=gate]'): pg.click('[data-act=gate]'); pg.click('[data-act=next]')
        elif free and pg.query_selector('[data-act=free]'):
            pg.click('.free summary'); pg.fill('textarea[id^=free-]', 'Önce paydaşları dinler, etki analizini yapar, seçenekleri gerekçeleriyle sunarım.')
            pg.click('[data-act=free]'); pg.wait_for_timeout(300); pg.click('[data-act=next]')
        elif pg.query_selector('[data-act=dec]:not([disabled])'):
            j = method if st['mi'] == 1 else '1'
            pg.click(f'[data-act=dec][data-j="{j}"]'); pg.wait_for_timeout(80); pg.click('[data-act=next]')
        else:
            raise AssertionError(f"görev {st['mi']} için yapılacak bir şey bulunamadı")
    return state(pg)

def new_page(b, ai):
    pg = b.new_page(viewport={'width': 1280, 'height': 860}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    if ai: pg.add_init_script(FAKE_AI)
    pg.goto(URL); pg.wait_for_timeout(600)
    return pg, errs

def start(pg, scen='sdwan', diff='normal'):
    pg.check(f'input[name=scen][value={scen}]'); pg.check(f'input[name=diff][value={diff}]')
    pg.fill('#nm', 'Test'); pg.click('[data-act=start]'); pg.wait_for_timeout(200)

def main():
    full = '--full' in sys.argv
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1); results = []
    try:
        with sync_playwright() as p:
            kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
            b = p.chromium.launch(**kw)
            def case(name, fn):
                t0 = time.time()
                try: fn(); results.append((name, True, '')); print(f'✓ {name} ({time.time() - t0:.0f} sn)')
                except Exception as e: results.append((name, False, str(e)[:300])); print(f'✗ {name}: {str(e)[:300]}')

            def short_plain():
                pg, errs = new_page(b, False); start(pg, 'sdwanShort', 'zor'); st = play(pg)
                assert st['app'] == 'end' and st['mi'] == st['limit'], st['mi']; assert not errs, errs
                assert pg.query_selector('text=Öğrenme karnesi'); pg.close()
            def short_ai_free():
                pg, errs = new_page(b, True); start(pg, 'sdwanShort', 'kolay'); st = play(pg, free=True)
                assert st['app'] == 'end'; assert st.get('free'), 'serbest cevap kaydı yok'; assert not errs, errs; pg.close()
            def nac():
                for ai in (False, True):
                    pg, errs = new_page(b, ai); start(pg, 'nac'); st = play(pg)
                    assert st['app'] == 'end' and st['files'].get('nacReq'), st['mi']; assert not errs, errs; pg.close()
            def migrate():
                pg, errs = new_page(b, False); start(pg)
                st = state(pg); st.pop('mv', None); st.pop('mid', None); st['mi'] = 19; st['dlv'] = 19  # eski kayıtta 19 = m19
                pg.evaluate(f"localStorage.setItem('{KEY}', JSON.stringify({json.dumps(st)}))"); pg.reload(); pg.wait_for_timeout(600)
                assert pg.evaluate("S.mv") == 2, 'taşıma çalışmadı'; assert pg.evaluate("G.missions[S.mi].id") == 'm19', pg.evaluate("G.missions[S.mi].id"); assert not errs, errs; pg.close()
            def full_run(m):
                def f():
                    pg, errs = new_page(b, m == '1'); start(pg); st = play(pg, ai=m == '1', method=m)
                    print(f"   gün {st['day']}, görev {st['mi']}, başarısız: {st.get('failed')}")
                    assert st['app'] == 'end' or st.get('failed'), st['mi']; assert not errs, errs; pg.close()
                return f

            case('Kısa senaryo · senaryo modu · zor', short_plain)
            case('Kısa senaryo · yapay zekâ · serbest cevap', short_ai_free)
            case('Hastane NAC senaryosu', nac)
            case('Eski kayıt taşıma', migrate)
            if full:
                case('Tam oyun · Scrum · yapay zekâ', full_run('1'))
                case('Tam oyun · Kanban · senaryo modu', full_run('3'))
            b.close()
    finally:
        srv.terminate()
    bad = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(bad)}/{len(results)} test geçti")
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
