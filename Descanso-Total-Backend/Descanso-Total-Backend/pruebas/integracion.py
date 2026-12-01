"""Ejecutar con servicios activos: python pruebas/integracion.py. Crea datos ficticios."""
import urllib.request as u, urllib.error, http.cookiejar, json, getpass, datetime, uuid
BASE='http://127.0.0.1:8080/api/v1'
password=getpass.getpass('Clave demo: ')
def cliente(): return u.build_opener(u.HTTPCookieProcessor(http.cookiejar.CookieJar()))
def call(c,path,method='GET',data=None,token=None,expected=200):
    headers={'Content-Type':'application/json'}
    if token: headers['Authorization']='Bearer '+token
    req=u.Request(BASE+path,data=json.dumps(data).encode() if data is not None else None,headers=headers,method=method)
    try:
        with c.open(req,timeout=15) as r: status=r.status; raw=r.read()
    except urllib.error.HTTPError as e: status=e.code;raw=e.read()
    assert status==expected,(method,path,status,raw.decode(errors='replace'))
    print('OK',method,path,status)
    return json.loads(raw) if raw else None
c=cliente(); g=call(c,'/acceso/login','POST',{'email':'huesped@descanso.test','password':password})['token']
g=call(c,'/acceso/refresh','POST',{})['token']
admin=cliente(); a=call(admin,'/acceso/login','POST',{'email':'admin@descanso.test','password':password})['token']
other=cliente(); mail='prueba-'+uuid.uuid4().hex[:10]+'@descanso.test';call(other,'/acceso/registro','POST',{'nombre':'Prueba','email':mail,'password':password},expected=201);o=call(other,'/acceso/login','POST',{'email':mail,'password':password})['token']
start=datetime.date.today()+datetime.timedelta(days=30); end=start+datetime.timedelta(days=2)
from urllib.parse import urlencode
rooms=call(c,'/servicios/habitaciones/disponibles?'+urlencode({'entrada':start,'salida':end,'personas':1}));assert rooms,'Sin habitaciones disponibles para prueba'; room=rooms[0]
d={'nombre':'Prueba','apellido':'EV3','email':'huesped@descanso.test','telefono':'912345678','rut':'12345678-9','entrada':str(start),'salida':str(end),'huespedes':1,'habitacion':room['nombre'],'total':1}
r=call(c,'/servicios/reservas','POST',d,g,201); code=r['codigo']; assert r['total']==room['precio']*2
try:
    call(c,'/servicios/reservas','POST',d,g,409)
    call(other,'/servicios/reservas/'+code,token=o,expected=404)
    call(c,'/servicios/reportes',token=g,expected=403)
    call(c,'/servicios/reservas/'+code,token=g)
    call(c,'/servicios/reservas/'+code,'PUT',{'entrada':str(start),'salida':str(end),'huespedes':1,'habitacion':room['nombre']},g)
    call(admin,'/servicios/reservas/'+code+'/estado/confirmar','PUT',token=a)
    r=call(c,'/servicios/reservas/'+code+'/servicios','PUT',[{'nombre':'Desayuno','cantidad':2,'precio':1}],g);assert r['totalServicios']==24000
finally:
    call(admin,'/servicios/reservas/'+code,'DELETE',token=a)
call(c,'/acceso/logout','POST',{},expected=204)
call(c,'/acceso/refresh','POST',{},expected=401)
print('Pruebas de integración seleccionadas completadas. RF07–RF09 requieren prueba manual con fechas de estadía.')
