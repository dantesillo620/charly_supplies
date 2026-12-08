import { PRECIO_ENCENDEDORES, PRODUCTOS, textoMayoreo } from '../catalog/catalog.data';
import { Producto } from '../catalog/catalog.models';
import {
  MENSAJE_GENERAL,
  WHATSAPP_GENERAL,
  enlaceWhatsAppProducto,
  mensajeProducto,
} from './whatsapp';

const base: Producto = {
  id: 'enc-999',
  nombre: 'Encendedor & Co',
  categoria: 'encendedores',
  imagenes: [],
  destacado: false,
  esEjemplo: false,
};

describe('whatsapp', () => {
  it('codifica la consulta general', () => {
    expect(WHATSAPP_GENERAL).toBe(
      `https://wa.me/523320700734?text=${encodeURIComponent(MENSAJE_GENERAL)}`,
    );
  });

  it('el pedido incluye nombre, referencia, precio y enlace a la foto', () => {
    const url = enlaceWhatsAppProducto({ ...base, precio: 85, precioAntes: 120 });
    const texto = decodeURIComponent(url.split('text=')[1]);
    expect(url.startsWith('https://wa.me/523320700734?text=')).toBe(true);
    expect(url).not.toContain(' ');
    expect(texto).toContain('quiero pedir: Encendedor & Co (ref. enc-999) de $85.');
    expect(texto).toContain('costo de envío');
    expect(texto).toMatch(/Foto del producto: https?:\/\/[^ ]+\/catalogo\/enc-999$/);
  });

  it('sin precio pregunta precio, disponibilidad y envío', () => {
    expect(mensajeProducto(base)).toContain(
      '¿Me compartes precio, disponibilidad y costo de envío?',
    );
  });

  it('todos los encendedores usan el precio de PRECIO_ENCENDEDORES', () => {
    const { regular, promocion } = PRECIO_ENCENDEDORES;
    const encendedores = PRODUCTOS.filter((p) => p.categoria === 'encendedores' && !p.esEjemplo);
    expect(encendedores.length).toBeGreaterThan(0);
    for (const p of encendedores) {
      expect(p.precio).toBe(promocion ?? regular);
      expect(p.precioAntes).toBe(promocion != null ? regular : undefined);
    }
  });

  it('las referencias de los productos son únicas y sin espacios', () => {
    const ids = PRODUCTOS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => /^[a-z0-9-]+$/.test(id))).toBe(true);
  });

  it('el precio de mayoreo es menor que el de menudeo', () => {
    for (const p of PRODUCTOS.filter((x) => x.mayoreo)) {
      expect(p.mayoreo!.precio).toBeLessThan(p.precio!);
    }
    expect(textoMayoreo({ ...base, precio: 180, mayoreo: { precio: 150, masDe: 5 } })).toBe(
      '$150 c/u en más de 5 piezas',
    );
    expect(textoMayoreo(base)).toBe('');
  });
});
