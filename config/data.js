export const countries = [
  { title: "China", value: "cn-cny", url: "/flags/CN@2x.png", currency: "cny" },
  {
    title: "Russia",
    value: "ru-rub",
    url: "/flags/RU@2x.png",
    currency: "rub",
  },
  {
    title: "France",
    value: "fr-eur",
    url: "/flags/FR@2x.png",
    currency: "eur",
  },
  {
    title: "Germany",
    value: "de-eur",
    url: "/flags/DE@2x.png",
    currency: "eur",
  },
  { title: "Italy", value: "it-eur", url: "/flags/IT@2x.png", currency: "eur" },
  {
    title: "United Kingdom",
    value: "gb-gbp",
    url: "/flags/GB@2x.png",
    currency: "gbp",
  },
  {
    title: "Australia",
    value: "au-aud",
    url: "/flags/AU@2x.png",
    currency: "aud",
  },
  {
    title: "United Arab Emirates",
    value: "ae-aed",
    url: "/flags/AE@2x.png",
    currency: "aed",
  },
  {
    title: "United States",
    value: "us-usd",
    url: "/flags/US@2x.png",
    currency: "usd",
  },
];

export const category = [
    {
        title: 'Mobile accessory',
        url: ''
    },
    {
        title: 'Electronics',
        url: ''
    },
    {
        title: 'Smartphones',
        url: ''
    },
    {
        title: 'Modern tech',
        url: ''
    },
    {
        title: 'See all',
        url: ''
    }
    
]

export const inputFields = [
    {
      name: "name",
      label: "Name",
      placeholder: "Product name",
      type: "text",
    },
    {
      name: "images",
      label: "Images",
      placeholder: "https://..., https://...",
      type: "text",
      help: "Comma-separated URLs, stored as text[].",
    },
    {
      name: "description_mdx",
      label: "Description",
      placeholder: "MDX description",
      type: "text",
    },
    {
      name: "prices",
      label: "Prices",
      placeholder: 'e.g. {"price": 1999, "pcs": "1/box"}',
      type: "text",
      help: "Valid JSON, stored as jsonb.",
    },
    {
      name: "stocks",
      label: "Stocks",
      placeholder: "10",
      type: "number",
      min: 0,
    },
    {
      name: "sold",
      label: "Sold",
      placeholder: "0",
      type: "number",
      min: 0,
    },
    {
      name: "details",
      label: "Details",
      placeholder: 'e.g. {"color": "red", "size": "L"}',
      type: "text",
      help: "Valid JSON, stored as jsonb.",
    },
    {
      name: "features",
      label: "Features",
      placeholder: "feature 1, feature 2",
      type: "text",
      help: "Comma-separated features, stored as text[].",
    },
    {
      name: "shipping_price",
      label: "Shipping price",
      placeholder: "200",
      type: "number",
      min: 0,
      step: "0.01",
    },
    {
      name: "discount",
      label: "Discount",
      placeholder: "e.g. 10% or 200 off",
      type: "text",
    },
    // {
    //   name: "category_id",
    //   label: "Category ID (uuid)",
    //   placeholder: "Optional category UUID",
    //   type: "text",
    // },
    // {
    //   name: "created_at",
    //   label: "Created at (ISO)",
    //   placeholder: "Optional, e.g. 2026-03-25T12:00:00Z",
    //   type: "text",
    // },
    // {
    //   name: "updated_at",
    //   label: "Updated at (ISO)",
    //   placeholder: "Optional, e.g. 2026-03-25T12:00:00Z",
    //   type: "text",
    // },
  ]
