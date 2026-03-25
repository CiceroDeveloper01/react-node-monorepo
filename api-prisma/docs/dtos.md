# Documentacao de DTOs

## Categories
Base path: `/v1/categories`

### Endpoints
- `POST /v1/categories`
- `GET /v1/categories`
- `GET /v1/categories/:id`
- `PUT /v1/categories/:id`
- `DELETE /v1/categories/:id`

### CreateCategoryDto
Finalidade: entrada para criar categoria.
Usado em: `POST /v1/categories`

```json
{
  "name": "Eletronicos"
}
```

### UpdateCategoryDto
Finalidade: entrada para atualizar categoria.
Usado em: `PUT /v1/categories/:id`

```json
{
  "name": "Informatica"
}
```

### CategoryQueryDto
Finalidade: query para listagem paginada.
Usado em: `GET /v1/categories`

```json
{
  "page": 1,
  "limit": 10,
  "search": "ele",
  "sortBy": "name",
  "sortDir": "asc"
}
```

### CategoryOutput
Finalidade: resposta de categoria.
Usado em: `POST /v1/categories`, `GET /v1/categories/:id`, `PUT /v1/categories/:id`, `DELETE /v1/categories/:id`

```json
{
  "id": "c1a2b3d4-0000-0000-0000-000000000000",
  "name": "Eletronicos",
  "createdAt": "2026-03-06T12:00:00.000Z",
  "updatedAt": "2026-03-06T12:00:00.000Z"
}
```

### CategoryPagedResponseDto
Finalidade: resposta paginada de categorias.
Usado em: `GET /v1/categories`

```json
{
  "data": [
    {
      "id": "c1a2b3d4-0000-0000-0000-000000000000",
      "name": "Eletronicos",
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

## Customers
Base path: `/v1/customers`

### Endpoints
- `POST /v1/customers`
- `GET /v1/customers`
- `GET /v1/customers/:id`
- `PUT /v1/customers/:id`
- `DELETE /v1/customers/:id`

### CreateCustomerAddressDto
Finalidade: entrada de endereco no create de customer.
Usado em: `POST /v1/customers` (dentro de `CreateCustomerDto.addresses`)

```json
{
  "zipCode": "01001000",
  "street": "Praca da Se",
  "number": "100",
  "complement": "Apto 10",
  "district": "Se",
  "city": "Sao Paulo",
  "state": "Sao Paulo"
}
```

### UpdateCustomerAddressDto
Finalidade: entrada de endereco no update de customer.
Usado em: `PUT /v1/customers/:id` (dentro de `UpdateCustomerDto.addresses`)

```json
{
  "street": "Rua Atualizada",
  "number": "200"
}
```

### CreateCustomerDto
Finalidade: entrada para criar customer.
Usado em: `POST /v1/customers`

```json
{
  "name": "Joao da Silva",
  "email": "joao@email.com",
  "cpf": "529.982.247-25",
  "phone": "11999998888",
  "birthDate": "1990-01-01",
  "addresses": [
    {
      "zipCode": "01001000",
      "street": "Praca da Se",
      "number": "100",
      "district": "Se",
      "city": "Sao Paulo",
      "state": "Sao Paulo"
    }
  ]
}
```

### UpdateCustomerDto
Finalidade: entrada para atualizar customer.
Usado em: `PUT /v1/customers/:id`

```json
{
  "name": "Joao Silva",
  "email": "joao.silva@email.com",
  "cpf": "52998224725",
  "phone": "1133334444",
  "birthDate": "1990-01-01",
  "addresses": [
    {
      "zipCode": "01001000",
      "street": "Praca da Se",
      "number": "200",
      "district": "Se",
      "city": "Sao Paulo",
      "state": "Sao Paulo"
    }
  ]
}
```

### CustomerQueryDto
Finalidade: query para listagem paginada de customers.
Usado em: `GET /v1/customers`

```json
{
  "page": 1,
  "limit": 10,
  "search": "joao",
  "sortBy": "name",
  "sortDir": "asc"
}
```

### CustomerAddressOutputDto
Finalidade: resposta de endereco de customer.
Usado em: dentro de `CustomerOutputDto` (`POST`, `GET/:id`, `PUT`, `DELETE`)

```json
{
  "id": "a1b2c3d4-0000-0000-0000-000000000000",
  "zipCode": "01001000",
  "street": "Praca da Se",
  "number": "100",
  "complement": "Apto 10",
  "district": "Se",
  "city": "Sao Paulo",
  "state": "Sao Paulo",
  "origin": "CUSTOMER",
  "createdAt": "2026-03-06T12:00:00.000Z",
  "updatedAt": "2026-03-06T12:00:00.000Z"
}
```

### CustomerOutputDto
Finalidade: resposta de customer.
Usado em: `POST /v1/customers`, `GET /v1/customers/:id`, `PUT /v1/customers/:id`, `DELETE /v1/customers/:id`

```json
{
  "id": "c1a2b3d4-0000-0000-0000-000000000000",
  "name": "Joao da Silva",
  "email": "joao@email.com",
  "cpf": "52998224725",
  "phone": "11999998888",
  "birthDate": "1990-01-01T00:00:00.000Z",
  "addresses": [
    {
      "id": "a1b2c3d4-0000-0000-0000-000000000000",
      "zipCode": "01001000",
      "street": "Praca da Se",
      "number": "100",
      "district": "Se",
      "city": "Sao Paulo",
      "state": "Sao Paulo",
      "origin": "CUSTOMER",
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:00:00.000Z"
    }
  ],
  "createdAt": "2026-03-06T12:00:00.000Z",
  "updatedAt": "2026-03-06T12:00:00.000Z"
}
```

### CustomerPagedResponseDto
Finalidade: resposta paginada de customers.
Usado em: `GET /v1/customers`

```json
{
  "data": [
    {
      "id": "c1a2b3d4-0000-0000-0000-000000000000",
      "name": "Joao da Silva",
      "email": "joao@email.com",
      "cpf": "52998224725",
      "phone": "11999998888",
      "birthDate": "1990-01-01T00:00:00.000Z",
      "addresses": [],
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

## Suppliers
Base path: `/v1/suppliers`

### Endpoints
- `POST /v1/suppliers`
- `GET /v1/suppliers`
- `GET /v1/suppliers/:id`
- `PUT /v1/suppliers/:id`
- `DELETE /v1/suppliers/:id`

### CreateSupplierAddressDto
Finalidade: entrada de endereco no create de supplier.
Usado em: `POST /v1/suppliers` (dentro de `CreateSupplierDto.addresses`)

```json
{
  "zipCode": "01001000",
  "street": "Praca da Se",
  "number": "100",
  "complement": "Apto 10",
  "district": "Se",
  "city": "Sao Paulo",
  "state": "SP"
}
```

### UpdateSupplierAddressDto
Finalidade: entrada de endereco no update de supplier.
Usado em: `PUT /v1/suppliers/:id` (dentro de `UpdateSupplierDto.addresses`)

```json
{
  "street": "Rua Nova",
  "number": "200"
}
```

### CreateSupplierDto
Finalidade: entrada para criar supplier.
Usado em: `POST /v1/suppliers`

```json
{
  "companyName": "Fornecedor XPTO LTDA",
  "cnpj": "11.222.333/0001-81",
  "email": "contato@fornecedor.com",
  "website": "https://fornecedor.com",
  "phone": "11999998888",
  "accountManager": "Maria Gestora",
  "addresses": [
    {
      "zipCode": "01001000",
      "street": "Praca da Se",
      "number": "100",
      "district": "Se",
      "city": "Sao Paulo",
      "state": "SP"
    }
  ],
  "supplierPaymentTerms": [
    {
      "paymentTermId": "11111111-1111-4111-8111-111111111111"
    }
  ]
}
```

### UpdateSupplierDto
Finalidade: entrada para atualizar supplier.
Usado em: `PUT /v1/suppliers/:id`

```json
{
  "companyName": "Fornecedor Atualizado LTDA",
  "cnpj": "11.222.333/0001-81",
  "email": "novo@fornecedor.com",
  "phone": "1133334444",
  "supplierPaymentTerms": [
    {
      "paymentTermId": "11111111-1111-4111-8111-111111111111"
    }
  ]
}
```

### SupplierQueryDto
Finalidade: query para listagem paginada de suppliers.
Usado em: `GET /v1/suppliers`

```json
{
  "page": 1,
  "limit": 10,
  "search": "xpto",
  "sortBy": "companyName",
  "sortDir": "asc"
}
```

### SupplierAddressOutputDto
Finalidade: resposta de endereco de supplier.
Usado em: dentro de `SupplierOutputDto` (`POST`, `GET/:id`, `PUT`, `DELETE`)

```json
{
  "id": "a1a2a3a4-0000-0000-0000-000000000000",
  "zipCode": "01001000",
  "street": "Praca da Se",
  "number": "100",
  "complement": "Apto 10",
  "district": "Se",
  "city": "Sao Paulo",
  "state": "SP",
  "origin": "SUPPLIER",
  "createdAt": "2026-03-06T12:00:00.000Z",
  "updatedAt": "2026-03-06T12:00:00.000Z"
}
```

### SupplierOutputDto
Finalidade: resposta de supplier.
Usado em: `POST /v1/suppliers`, `GET /v1/suppliers/:id`, `PUT /v1/suppliers/:id`, `DELETE /v1/suppliers/:id`

```json
{
  "id": "s1s2s3s4-0000-0000-0000-000000000000",
  "companyName": "Fornecedor XPTO LTDA",
  "cnpj": "11222333000181",
  "email": "contato@fornecedor.com",
  "website": "https://fornecedor.com",
  "phone": "11999998888",
  "accountManager": "Maria Gestora",
  "addresses": [],
  "supplierPaymentTerms": [
    {
      "paymentTermId": "11111111-1111-4111-8111-111111111111"
    }
  ],
  "createdAt": "2026-03-06T12:00:00.000Z",
  "updatedAt": "2026-03-06T12:00:00.000Z"
}
```

### SupplierPagedResponseDto
Finalidade: resposta paginada de suppliers.
Usado em: `GET /v1/suppliers`

```json
{
  "data": [
    {
      "id": "s1s2s3s4-0000-0000-0000-000000000000",
      "companyName": "Fornecedor XPTO LTDA",
      "cnpj": "11222333000181",
      "email": "contato@fornecedor.com",
      "phone": "11999998888",
      "accountManager": "Maria Gestora",
      "addresses": [],
      "supplierPaymentTerms": [],
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

## Products
Base path: `/v1/products`

### Endpoints
- `POST /v1/products`
- `GET /v1/products`
- `GET /v1/products/:id`
- `PUT /v1/products/:id`
- `DELETE /v1/products/:id`

### CreateProductDto
Finalidade: entrada para criar product.
Usado em: `POST /v1/products`

```json
{
  "name": "Notebook",
  "categoryId": "635cc9b3-1130-4fc9-8c8b-74b59b2e6416"
}
```

### UpdateProductDto
Finalidade: entrada para atualizar product.
Usado em: `PUT /v1/products/:id`

```json
{
  "name": "Notebook Pro",
  "categoryId": "635cc9b3-1130-4fc9-8c8b-74b59b2e6416"
}
```

### ProductQueryDto
Finalidade: query para listagem paginada de products.
Usado em: `GET /v1/products`

```json
{
  "page": 1,
  "limit": 10,
  "search": "note",
  "sortBy": "name",
  "sortDir": "asc"
}
```

### ProductCategoryOutputDto
Finalidade: objeto aninhado da categoria no output de product.
Usado em: dentro de `ProductOutputDto`

```json
{
  "categoryId": "635cc9b3-1130-4fc9-8c8b-74b59b2e6416",
  "name": "Computadores"
}
```

### ProductOutputDto
Finalidade: resposta de product.
Usado em: `POST /v1/products`, `GET /v1/products/:id`, `PUT /v1/products/:id`, `DELETE /v1/products/:id`

```json
{
  "id": "8f27e143-5c91-46f6-b346-3c00668e8842",
  "name": "Notebook",
  "category": {
    "categoryId": "635cc9b3-1130-4fc9-8c8b-74b59b2e6416",
    "name": "Computadores"
  },
  "createdAt": "2026-03-07T00:06:41.085Z",
  "updatedAt": "2026-03-07T00:06:41.085Z"
}
```

### ProductPagedResponseDto
Finalidade: resposta paginada de products.
Usado em: `GET /v1/products`

```json
{
  "data": [
    {
      "id": "8f27e143-5c91-46f6-b346-3c00668e8842",
      "name": "Notebook",
      "category": {
        "categoryId": "635cc9b3-1130-4fc9-8c8b-74b59b2e6416",
        "name": "Computadores"
      },
      "createdAt": "2026-03-07T00:06:41.085Z",
      "updatedAt": "2026-03-07T00:06:41.085Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

## SupplierProducts
Base path: `/v1/suppliers/:supplierId/products`

### Endpoints
- `GET /v1/suppliers/:supplierId/products`
- `POST /v1/suppliers/:supplierId/products`
- `PUT /v1/suppliers/:supplierId/products/:productId`
- `PATCH /v1/suppliers/:supplierId/products/:productId/preferred`
- `DELETE /v1/suppliers/:supplierId/products/:productId`

### CreateSupplierProductDto
Finalidade: entrada para adicionar produto ao catalogo do supplier.
Usado em: `POST /v1/suppliers/:supplierId/products`

```json
{
  "productId": "00000000-0000-4000-8000-000000000010",
  "cost": 19.9,
  "leadTimeDays": 3,
  "minOrderQty": 10,
  "supplierSku": "SUP-001",
  "isPreferred": false
}
```

### UpdateSupplierProductDto
Finalidade: entrada para atualizar vinculo supplier-product.
Usado em: `PUT /v1/suppliers/:supplierId/products/:productId`

```json
{
  "cost": 25.7,
  "leadTimeDays": 5,
  "minOrderQty": 12,
  "supplierSku": "SUP-002",
  "isPreferred": true
}
```

### SupplierProductQueryDto
Finalidade: query opcional para filtros de catalogo.
Usado em: opcional para `GET /v1/suppliers/:supplierId/products`

```json
{
  "preferredOnly": "true"
}
```

### SupplierProductCatalogOutputDto
Finalidade: resposta de listagem de catalogo do supplier.
Usado em: `GET /v1/suppliers/:supplierId/products`

```json
{
  "supplierId": "00000000-0000-4000-8000-000000000001",
  "productId": "00000000-0000-4000-8000-000000000010",
  "productName": "Produto XPTO",
  "cost": 19.9,
  "leadTimeDays": 3,
  "minOrderQty": 10,
  "supplierSku": "SUP-001",
  "isPreferred": false
}
```

### SupplierProductOutputDto
Finalidade: resposta completa do vinculo supplier-product.
Usado em: `POST`, `PUT`, `PATCH preferred`, `DELETE` do base path de supplier-products

```json
{
  "supplierId": "00000000-0000-4000-8000-000000000001",
  "productId": "00000000-0000-4000-8000-000000000010",
  "cost": 19.9,
  "leadTimeDays": 3,
  "minOrderQty": 10,
  "supplierSku": "SUP-001",
  "isPreferred": false,
  "productName": "Produto XPTO",
  "createdAt": "2026-03-06T12:00:00.000Z",
  "updatedAt": "2026-03-06T12:00:00.000Z"
}
```

## Address Lookup
Base path: `/v1/address-lookup`

### Endpoints
- `GET /v1/address-lookup/search`

### AddressLookupQueryDto
Finalidade: query de busca de endereco por UF, cidade e rua.
Usado em: `GET /v1/address-lookup/search`

```json
{
  "state": "SP",
  "city": "Sao Paulo",
  "street": "Domingos"
}
```

### AddressLookupOutputDto
Finalidade: item de resposta de busca de endereco.
Usado em: `GET /v1/address-lookup/search`

```json
{
  "zipCode": "01001-000",
  "street": "Praca da Se",
  "complement": "lado impar",
  "district": "Se",
  "city": "Sao Paulo",
  "state": "SP"
}
```
