# Gramla

Türkiye'deki gram altın alış ve satış fiyatlarıyla işlem tutarını hesaplayan, HTML, CSS ve Vanilla JavaScript ile hazırlanmış statik web uygulaması.

## Çalıştırma

`index.html` dosyasını bir tarayıcıda açın. API bağlantılarının çalışması için tarayıcının ağa erişmesi ve ilgili API sunucularının sayfanın kaynağına CORS izni vermesi gerekir. Geliştirme sırasında bir statik HTTP sunucusu kullanabilir veya projeyi GitHub Pages/Netlify üzerinde yayınlayabilirsiniz.

## Fiyat kaynakları

Hesaplama her işlemde önce Gramhane API'sini dener. Bu istek başarısız olursa Trunçgil API'si yedek kaynak olarak denenir. Her iki kaynağın yanıtı da alan ve sayısal değer bakımından doğrulanır. İstekler `GET` ve `mode: "cors"` ile gönderilir; özel request header veya credentials kullanılmaz.

- Gramhane: `https://api.gramhane.com/v1/prices.json`
- Trunçgil: `https://finans.truncgil.com/v4/today.json`

İki kaynak da erişilemiyorsa hesaplama yapılmaz ve kullanıcıya hata gösterilir. Önceki istekten kalan fiyat kullanılmaz.

## Proje yapısı

```text
gramla/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── README.md
└── .gitignore
```
