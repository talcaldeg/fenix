"""Ejecutar con python herramientas/test_mayusculas.py."""
import unittest
from revisar_libros import MAYUSCULA_VIEJA, mayusculas_viejas, texto_para_mayusculas


class Mayusculas(unittest.TestCase):
    def casos(self, texto):
        return MAYUSCULA_VIEJA.findall(texto_para_mayusculas(texto))

    def test_historia_de_un_alma(self):
        ejemplos = ["que Se apresura", "que Se acuerda", "que Se había dignado",
                    "corazoncito, Se complació", "así Yo los consolaré", "en Mi seno",
                    "sobre Mis rodillas", "Apacienta Mis corderos", "que Se digne",
                    "la voluntad de Mi Padre", "Pero Yo les digo"]
        for ejemplo in ejemplos:
            with self.subTest(ejemplo=ejemplo):
                self.assertEqual(len(self.casos(ejemplo)), 1)
                self.assertFalse(self.casos(ejemplo.lower()))

    def test_contextos(self):
        self.assertEqual(self.casos("que <em>Se</em> acerca a&nbsp;Mi Padre y a\nSu Hijo"),
                         ["Mi", "Su"])  # lo que abre una cursiva suele ser título u otra lengua
        self.assertEqual(self.casos("para servirLe y entregarMe a Ti"), ["Le", "Me"])
        self.assertEqual(self.casos("que Me ama y Nos guía, con Tus dones y Su amor"),
                         ["Me", "Nos", "Tus", "Su"])

    def test_tratamiento_partido_entre_paginas(self):
        for t in ["y que, si Su Ma-", "solemnemente de Su Majes-", "los grandes sabios de Su"]:
            self.assertFalse(mayusculas_viejas("x", t), t)
        for t in ["por Su amor", "hizo Su Madre", "con Su ma-"]:
            self.assertEqual(len(mayusculas_viejas("x", t)), 1, t)

    def test_vistas_por_libro(self):
        t = "¿Qué desea Vuestra Gracia? Que Se apresura"
        self.assertEqual([m.group(0) for m in mayusculas_viejas("shakespeare-macbeth", t)], ["Se"])
        self.assertEqual(len(mayusculas_viejas("otro-libro", t)), 2)

    def test_excepciones(self):
        for ejemplo in ["Tú lo sabes, Él confía en Ti.", "con su Padre y su Hijo",
                        "a Su Santidad y a Su Excelencia", "de Su Majestad",
                        "el Te Deum", "en Les Buissonnets", "en Le Petit Prince",
                        "método Le-Roy", "dice: «Mi vocación es el amor».",
                        "cantó Tu es Petrus", "<p>amor</p><p>Se levantó.</p>",
                        "Padre. Yo sé que me amas.", "en MI PODER",
                        "a Mí mismo", "<figcaption>Pipas</figcaption><p>Lo que más</p>"]:
            with self.subTest(ejemplo=ejemplo):
                self.assertFalse(self.casos(ejemplo))


if __name__ == "__main__":
    unittest.main()
