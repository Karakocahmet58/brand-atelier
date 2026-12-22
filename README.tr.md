# Brand Atelier

Gerçek marka sitelerini inceleyen, işin kendi dünyasından özgün bir marka yönü çıkaran, siteyi kuran ve sonucun referanslara benzeyip benzemediğini denetleyen bir Claude skill'i.

[English](README.md)

## Ne yapar

1. **Araştırma.** Siteleri Claude'un tarayıcı aracıyla açar; renk, yazı, yapı ve ekran görüntüsü kaydeder. 15 alandan 40 ana sayfanın tarihli notlarıyla gelir.
2. **Yön.** Konunun somut gerçeklerinden üç yön üretir, rakibe de uyacak kadar genel olanı eler.
3. **Yapım.** Önce metni, sonra siteyi yazar. Fiyat ya da müşteri yorumu uydurmaz, görünür yer tutucu bırakır.
4. **Denetim.** Yeni sayfa ile referanslar arasındaki ortak renk, yazı tipi, ifade ve bölüm sırasını listeler. Var olan siteleri de değerlendirir.

## Kurulum

Claude Code içinde:

```
/plugin marketplace add Karakocahmet58/brand-atelier
/plugin install brand-atelier@brand-atelier
```

Yeni araştırma ve görsel denetim, Claude oturumunuzdaki tarayıcı aracını kullanır. Tarayıcı yoksa skill hazır notlarla çalışır ve neyi denetleyemediğini söyler.

## Örnek

> Kars'ta gravyer yapan bir aile işletmesi için marka ve tek sayfalık site tasarla. Önce farklı alanlardan siteleri gez.

## Gizlilik ve sınırlar

Eklenti yalnızca yazıdan oluşur; program, kanca, telemetri ya da kimlik bilgisi içermez. Araştırma sırasında Claude, iş için seçilen siteleri kendi araçlarıyla açar. Denetim yalnızca gezilen referanslara karşı geçerlidir, marka tescil araştırması değildir. Marka adları sahiplerine aittir; hiçbir bağlantı ima edilmez.

Lisans: Apache-2.0
