# TypeScript 学习笔记

## 基础知识

### 类型系统
TypeScript 是 JavaScript 的超集，添加了静态类型检查。

### 基本类型
```typescript
// 基本类型
let isDone: boolean = false;
let decimal: number = 6;
let color: string = "blue";
let list: number[] = [1, 2, 3];

// 元组
let x: [string, number];
x = ["hello", 10];

// 枚举
enum Color {Red, Green, Blue}
let c: Color = Color.Green;
```

### 接口
```typescript
interface Person {
  firstName: string;
  lastName: string;
  age?: number;  // 可选属性
}

function greet(person: Person) {
  return `Hello, ${person.firstName} ${person.lastName}`;
}
```

### 泛型
```typescript
function identity<T>(arg: T): T {
  return arg;
}

let output = identity<string>("myString");
```

## 高级特性

### 联合类型
```typescript
function padLeft(value: string, padding: string | number) {
  // ...
}
```

### 交叉类型
```typescript
interface ErrorHandling {
  success: boolean;
  error?: { message: string };
}

interface ArtworksData {
  artworks: { title: string }[];
}

type ArtworksResponse = ArtworksData & ErrorHandling;
```

## 实用工具

### 类型守卫
```typescript
function isString(test: any): test is string {
  return typeof test === "string";
}
```

## 参考资源
- [TypeScript 官方文档](https://www.typescriptlang.org/)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)

#typescript #programming #learning #tutorial #reference
