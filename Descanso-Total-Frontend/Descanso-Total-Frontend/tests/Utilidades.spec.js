import {describe,it,expect} from 'vitest';
import {normalizarRut,rutValido,telefonoValido} from '../src/utils/validaciones';
import {categoriaHabitacion,agruparHabitaciones,imagenHabitacion,descripcionHabitacion} from '../src/utils/habitaciones';
describe('Validaciones',()=>{
it('normaliza RUT con puntos y espacios',()=>expect(normalizarRut(' 12.345.678-5 ')).toBe('12345678-5'));
it.each(['12345678-5','20.345.345-0'])('acepta RUT válido %s',r=>expect(rutValido(r)).toBe(true));
it.each(['12345678-0','abc',null])('rechaza RUT inválido %s',r=>expect(rutValido(r)).toBe(false));
it('acepta teléfono de nueve dígitos con espacios',()=>expect(telefonoValido('9 1234 5678')).toBe(true));
it.each(['123','abcdefghi',null])('rechaza teléfono inválido %s',t=>expect(telefonoValido(t)).toBe(false));
});
describe('Categorías de habitaciones',()=>{
it('quita numeración individual',()=>expect(categoriaHabitacion('Habitación Doble 031')).toBe('Habitación Doble'));
it('usa categoría genérica sin nombre',()=>expect(categoriaHabitacion(null)).toBe('Habitación'));
it('agrupa por categoría, capacidad y precio y ordena',()=>{const h=[{nombre:'Doble 1',capacidad:2,precio:85000},{nombre:'Simple 2',capacidad:1,precio:65000},{nombre:'Doble 3',capacidad:2,precio:85000}];const g=agruparHabitaciones(h);expect(g.map(x=>x.precio)).toEqual([65000,85000]);expect(g[1].habitaciones).toHaveLength(2);});
it.each([['Suite Presidencial','suite-presidencial'],['Suite Ejecutiva','suite-ejecutiva'],['Superior','habitacion-superior'],['Doble','habitacion-doble'],['Simple','habitacion-simple'],['Otra','portada']])('imagen y descripción de %s',(n,f)=>{expect(imagenHabitacion(n)).toBe('/images/'+f+'.webp');expect(descripcionHabitacion(n).length).toBeGreaterThan(20);});
});
