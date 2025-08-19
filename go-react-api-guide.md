# Go + React API開発 基礎知識ガイド

このドキュメントは、Go言語とReactを使ったAPI開発インターンの予習用にまとめた基礎知識集です。

## 目次
1. [Go言語の基礎](#go言語の基礎)
2. [Go言語でのAPI開発](#go言語でのapi開発)
3. [React.jsの基礎](#reactjsの基礎)
4. [React + Go API連携](#react--go-api連携)
5. [プロジェクト構成](#プロジェクト構成)
6. [開発ツールとセットアップ](#開発ツールとセットアップ)

---

## Go言語の基礎

### Go言語とは
- Googleが開発したオープンソースプログラミング言語
- シンプルで読みやすい構文
- 高速なコンパイル・実行
- 並行処理（goroutine）に優れている
- ガベージコレクション機能
- 静的型付け

### 基本文法

#### 変数宣言
```go
// var キーワードを使用
var name string = "Go"
var age int = 15

// 短縮記法（型推論）
name := "Go"
age := 15

// 複数変数の同時宣言
var (
    name string = "Go"
    age  int    = 15
)
```

#### 基本データ型
```go
// 数値型
var i int = 42
var f float64 = 3.14

// 文字列型
var s string = "Hello, Go"

// ブール型
var b bool = true

// 配列とスライス
var arr [3]int = [3]int{1, 2, 3}
var slice []int = []int{1, 2, 3}

// マップ
var m map[string]int = map[string]int{
    "apple":  100,
    "banana": 200,
}
```

#### 関数
```go
// 基本的な関数
func add(a, b int) int {
    return a + b
}

// 複数の戻り値
func divide(a, b float64) (float64, error) {
    if b == 0 {
        return 0, errors.New("division by zero")
    }
    return a / b, nil
}

// 名前付き戻り値
func calculate(a, b int) (sum, product int) {
    sum = a + b
    product = a * b
    return // 名前付き戻り値は自動で返される
}
```

#### 構造体
```go
type User struct {
    ID    int    `json:"id"`
    Name  string `json:"name"`
    Email string `json:"email"`
}

// メソッド
func (u *User) GetFullInfo() string {
    return fmt.Sprintf("ID: %d, Name: %s, Email: %s", u.ID, u.Name, u.Email)
}
```

#### インターフェース
```go
type Writer interface {
    Write([]byte) (int, error)
}

type Logger interface {
    Log(message string)
}
```

#### エラーハンドリング
```go
func readFile(filename string) ([]byte, error) {
    data, err := os.ReadFile(filename)
    if err != nil {
        return nil, fmt.Errorf("failed to read file %s: %w", filename, err)
    }
    return data, nil
}

// 使用例
data, err := readFile("config.txt")
if err != nil {
    log.Fatal(err)
}
```

#### Goroutine（並行処理）
```go
// Goroutineの基本
func main() {
    go func() {
        fmt.Println("This runs concurrently")
    }()
    
    fmt.Println("This runs in main goroutine")
    time.Sleep(time.Second) // Goroutineの完了を待つ
}

// チャンネルを使った通信
func main() {
    ch := make(chan string)
    
    go func() {
        ch <- "Hello from goroutine"
    }()
    
    message := <-ch
    fmt.Println(message)
}
```

---

## Go言語でのAPI開発

### net/httpパッケージ（標準ライブラリ）

#### 基本的なHTTPサーバー
```go
package main

import (
    "encoding/json"
    "fmt"
    "log"
    "net/http"
)

type User struct {
    ID   int    `json:"id"`
    Name string `json:"name"`
}

func main() {
    http.HandleFunc("/users", usersHandler)
    http.HandleFunc("/users/", userHandler)
    
    fmt.Println("Server starting on :8080")
    log.Fatal(http.ListenAndServe(":8080", nil))
}

func usersHandler(w http.ResponseWriter, r *http.Request) {
    switch r.Method {
    case http.MethodGet:
        getUsers(w, r)
    case http.MethodPost:
        createUser(w, r)
    default:
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
    }
}

func getUsers(w http.ResponseWriter, r *http.Request) {
    users := []User{
        {ID: 1, Name: "Alice"},
        {ID: 2, Name: "Bob"},
    }
    
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(users)
}

func createUser(w http.ResponseWriter, r *http.Request) {
    var user User
    if err := json.NewDecoder(r.Body).Decode(&user); err != nil {
        http.Error(w, "Invalid JSON", http.StatusBadRequest)
        return
    }
    
    // ここでデータベースに保存する処理を実装
    user.ID = 3 // 仮のID
    
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusCreated)
    json.NewEncoder(w).Encode(user)
}
```

### Ginフレームワーク

Ginは高速で軽量なGoのWebフレームワークです。

#### Ginのインストール
```bash
go mod init your-project-name
go get github.com/gin-gonic/gin
```

#### 基本的なGinアプリケーション
```go
package main

import (
    "net/http"
    "strconv"
    
    "github.com/gin-gonic/gin"
)

type User struct {
    ID   int    `json:"id"`
    Name string `json:"name"`
}

var users = []User{
    {ID: 1, Name: "Alice"},
    {ID: 2, Name: "Bob"},
}

func main() {
    r := gin.Default()
    
    // CORS対応
    r.Use(func(c *gin.Context) {
        c.Header("Access-Control-Allow-Origin", "*")
        c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        c.Header("Access-Control-Allow-Headers", "Content-Type")
        
        if c.Request.Method == "OPTIONS" {
            c.AbortWithStatus(204)
            return
        }
        
        c.Next()
    })
    
    // ルーティング
    api := r.Group("/api/v1")
    {
        api.GET("/users", getUsers)
        api.GET("/users/:id", getUserByID)
        api.POST("/users", createUser)
        api.PUT("/users/:id", updateUser)
        api.DELETE("/users/:id", deleteUser)
    }
    
    r.Run(":8080")
}

func getUsers(c *gin.Context) {
    c.JSON(http.StatusOK, gin.H{"data": users})
}

func getUserByID(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
        return
    }
    
    for _, user := range users {
        if user.ID == id {
            c.JSON(http.StatusOK, gin.H{"data": user})
            return
        }
    }
    
    c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
}

func createUser(c *gin.Context) {
    var newUser User
    
    if err := c.ShouldBindJSON(&newUser); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    newUser.ID = len(users) + 1
    users = append(users, newUser)
    
    c.JSON(http.StatusCreated, gin.H{"data": newUser})
}

func updateUser(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
        return
    }
    
    var updatedUser User
    if err := c.ShouldBindJSON(&updatedUser); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    for i, user := range users {
        if user.ID == id {
            updatedUser.ID = id
            users[i] = updatedUser
            c.JSON(http.StatusOK, gin.H{"data": updatedUser})
            return
        }
    }
    
    c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
}

func deleteUser(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
        return
    }
    
    for i, user := range users {
        if user.ID == id {
            users = append(users[:i], users[i+1:]...)
            c.JSON(http.StatusOK, gin.H{"message": "User deleted successfully"})
            return
        }
    }
    
    c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
}
```

### データベース連携

#### GORM（Go ORM）
```go
package main

import (
    "github.com/gin-gonic/gin"
    "gorm.io/driver/postgres"
    "gorm.io/gorm"
)

type User struct {
    ID    uint   `json:"id" gorm:"primaryKey"`
    Name  string `json:"name"`
    Email string `json:"email"`
}

var db *gorm.DB

func main() {
    // データベース接続
    dsn := "host=localhost user=username password=password dbname=mydb port=5432"
    var err error
    db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
    if err != nil {
        panic("failed to connect database")
    }
    
    // マイグレーション
    db.AutoMigrate(&User{})
    
    r := gin.Default()
    
    r.GET("/users", getUsers)
    r.POST("/users", createUser)
    
    r.Run(":8080")
}

func getUsers(c *gin.Context) {
    var users []User
    db.Find(&users)
    c.JSON(200, users)
}

func createUser(c *gin.Context) {
    var user User
    if err := c.ShouldBindJSON(&user); err != nil {
        c.JSON(400, gin.H{"error": err.Error()})
        return
    }
    
    db.Create(&user)
    c.JSON(201, user)
}
```

---

## React.jsの基礎

### React.jsとは
- Facebookが開発したJavaScriptライブラリ
- ユーザーインターフェース構築に特化
- コンポーネントベースの開発
- 仮想DOM（Virtual DOM）
- 宣言的プログラミング

### 基本概念

#### コンポーネント
```jsx
// 関数コンポーネント
function Welcome(props) {
    return <h1>Hello, {props.name}</h1>;
}

// Arrow Function版
const Welcome = (props) => {
    return <h1>Hello, {props.name}</h1>;
}

// 使用例
function App() {
    return (
        <div>
            <Welcome name="Alice" />
            <Welcome name="Bob" />
        </div>
    );
}
```

#### JSX
```jsx
const element = <h1>Hello, world!</h1>;

// JSXに式を埋め込む
const name = 'Josh Perez';
const element = <h1>Hello, {name}</h1>;

// 属性の指定
const element = <img src={user.avatarUrl} alt={user.name} />;
```

#### State（useState Hook）
```jsx
import React, { useState } from 'react';

function Counter() {
    const [count, setCount] = useState(0);
    
    return (
        <div>
            <p>You clicked {count} times</p>
            <button onClick={() => setCount(count + 1)}>
                Click me
            </button>
        </div>
    );
}
```

#### Effect（useEffect Hook）
```jsx
import React, { useState, useEffect } from 'react';

function UserProfile({ userId }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await fetch(`/api/users/${userId}`);
                const userData = await response.json();
                setUser(userData);
            } catch (error) {
                console.error('Error fetching user:', error);
            } finally {
                setLoading(false);
            }
        };
        
        fetchUser();
    }, [userId]); // userIdが変更されたときに再実行
    
    if (loading) return <div>Loading...</div>;
    if (!user) return <div>User not found</div>;
    
    return (
        <div>
            <h1>{user.name}</h1>
            <p>{user.email}</p>
        </div>
    );
}
```

#### イベントハンドリング
```jsx
function Button() {
    function handleClick(e) {
        e.preventDefault();
        console.log('The link was clicked.');
    }
    
    return (
        <a href="#" onClick={handleClick}>
            Click me
        </a>
    );
}
```

#### 条件付きレンダリング
```jsx
function Greeting({ isLoggedIn }) {
    if (isLoggedIn) {
        return <h1>Welcome back!</h1>;
    }
    return <h1>Please sign up.</h1>;
}

// 三項演算子を使用
function Greeting({ isLoggedIn }) {
    return (
        <div>
            {isLoggedIn ? <h1>Welcome back!</h1> : <h1>Please sign up.</h1>}
        </div>
    );
}
```

#### リストレンダリング
```jsx
function UserList({ users }) {
    return (
        <ul>
            {users.map(user => (
                <li key={user.id}>
                    {user.name} - {user.email}
                </li>
            ))}
        </ul>
    );
}
```

---

## React + Go API連携

### fetch APIを使用した基本的なAPI呼び出し

#### GET リクエスト
```jsx
import React, { useState, useEffect } from 'react';

function UserList() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    useEffect(() => {
        fetchUsers();
    }, []);
    
    const fetchUsers = async () => {
        try {
            const response = await fetch('http://localhost:8080/api/v1/users');
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            setUsers(data.data);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };
    
    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;
    
    return (
        <div>
            <h1>Users</h1>
            <ul>
                {users.map(user => (
                    <li key={user.id}>{user.name}</li>
                ))}
            </ul>
        </div>
    );
}
```

#### POST リクエスト
```jsx
import React, { useState } from 'react';

function UserForm({ onUserCreated }) {
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const response = await fetch('http://localhost:8080/api/v1/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name }),
            });
            
            if (!response.ok) {
                throw new Error('Failed to create user');
            }
            
            const data = await response.json();
            onUserCreated(data.data);
            setName('');
        } catch (error) {
            console.error('Error creating user:', error);
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter user name"
                required
            />
            <button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create User'}
            </button>
        </form>
    );
}
```

### カスタムフックを使用したAPI管理

```jsx
// hooks/useApi.js
import { useState, useEffect } from 'react';

export function useApi(url) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                const result = await response.json();
                setData(result);
            } catch (error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        
        fetchData();
    }, [url]);
    
    return { data, loading, error };
}

// 使用例
function UserList() {
    const { data, loading, error } = useApi('http://localhost:8080/api/v1/users');
    
    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error.message}</div>;
    
    return (
        <ul>
            {data.data.map(user => (
                <li key={user.id}>{user.name}</li>
            ))}
        </ul>
    );
}
```

### Axiosを使用したAPI呼び出し

```bash
npm install axios
```

```jsx
import axios from 'axios';

// APIクライアントの設定
const apiClient = axios.create({
    baseURL: 'http://localhost:8080/api/v1',
    timeout: 10000,
});

// リクエストインターセプター
apiClient.interceptors.request.use(
    (config) => {
        // 認証トークンの追加など
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// レスポンスインターセプター
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            // 認証エラーの処理
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// API関数
export const userApi = {
    getUsers: () => apiClient.get('/users'),
    getUser: (id) => apiClient.get(`/users/${id}`),
    createUser: (userData) => apiClient.post('/users', userData),
    updateUser: (id, userData) => apiClient.put(`/users/${id}`, userData),
    deleteUser: (id) => apiClient.delete(`/users/${id}`),
};

// 使用例
import React, { useState, useEffect } from 'react';
import { userApi } from './api/userApi';

function UserList() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        fetchUsers();
    }, []);
    
    const fetchUsers = async () => {
        try {
            const response = await userApi.getUsers();
            setUsers(response.data.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };
    
    const handleDeleteUser = async (id) => {
        try {
            await userApi.deleteUser(id);
            setUsers(users.filter(user => user.id !== id));
        } catch (error) {
            console.error('Error deleting user:', error);
        }
    };
    
    if (loading) return <div>Loading...</div>;
    
    return (
        <div>
            <h1>Users</h1>
            {users.map(user => (
                <div key={user.id}>
                    <span>{user.name}</span>
                    <button onClick={() => handleDeleteUser(user.id)}>
                        Delete
                    </button>
                </div>
            ))}
        </div>
    );
}
```

---

## プロジェクト構成

### Go API プロジェクト構成

```
go-api/
├── cmd/
│   └── server/
│       └── main.go          # エントリーポイント
├── internal/
│   ├── handlers/            # HTTPハンドラー
│   │   ├── user.go
│   │   └── auth.go
│   ├── models/              # データモデル
│   │   ├── user.go
│   │   └── response.go
│   ├── services/            # ビジネスロジック
│   │   ├── user_service.go
│   │   └── auth_service.go
│   ├── repositories/        # データアクセス層
│   │   ├── user_repository.go
│   │   └── interfaces.go
│   ├── middleware/          # ミドルウェア
│   │   ├── auth.go
│   │   ├── cors.go
│   │   └── logging.go
│   └── config/              # 設定
│       └── config.go
├── pkg/                     # 外部パッケージ
│   ├── database/
│   │   └── connection.go
│   └── utils/
│       └── validator.go
├── migrations/              # データベースマイグレーション
├── docs/                    # API ドキュメント
├── go.mod
├── go.sum
├── .env
└── README.md
```

### React プロジェクト構成

```
react-app/
├── public/
│   ├── index.html
│   └── favicon.ico
├── src/
│   ├── components/          # 再利用可能なコンポーネント
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   └── layout/
│   │       ├── Header.jsx
│   │       ├── Footer.jsx
│   │       └── Sidebar.jsx
│   ├── pages/               # ページコンポーネント
│   │   ├── HomePage.jsx
│   │   ├── UserListPage.jsx
│   │   └── UserDetailPage.jsx
│   ├── hooks/               # カスタムフック
│   │   ├── useApi.js
│   │   ├── useAuth.js
│   │   └── useLocalStorage.js
│   ├── services/            # API呼び出し
│   │   ├── api.js
│   │   ├── userService.js
│   │   └── authService.js
│   ├── utils/               # ユーティリティ関数
│   │   ├── constants.js
│   │   ├── helpers.js
│   │   └── validators.js
│   ├── styles/              # スタイルファイル
│   │   ├── globals.css
│   │   └── components/
│   ├── contexts/            # React Context
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   ├── App.jsx
│   ├── index.js
│   └── App.css
├── package.json
├── package-lock.json
└── README.md
```

### フルスタックプロジェクト構成

```
my-fullstack-app/
├── backend/                 # Go API
│   ├── cmd/
│   ├── internal/
│   ├── pkg/
│   ├── go.mod
│   └── go.sum
├── frontend/                # React App
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── package-lock.json
├── docker-compose.yml       # 開発環境
├── Dockerfile.backend
├── Dockerfile.frontend
├── .gitignore
└── README.md
```

---

## 開発ツールとセットアップ

### 必要なツール

#### Go開発環境
1. **Go言語のインストール**
   ```bash
   # macOS (Homebrew)
   brew install go
   
   # Ubuntu/Debian
   sudo apt update
   sudo apt install golang-go
   
   # Windows
   # https://golang.org/dl/ からダウンロード
   ```

2. **Go開発に便利なツール**
   ```bash
   # Air (ホットリロード)
   go install github.com/cosmtrek/air@latest
   
   # golangci-lint (リンター)
   go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest
   
   # gofmt (フォーマッター) - Go標準
   # govet (静的解析) - Go標準
   ```

#### React開発環境
1. **Node.jsのインストール**
   ```bash
   # macOS (Homebrew)
   brew install node
   
   # Ubuntu/Debian
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Windows
   # https://nodejs.org/ からダウンロード
   ```

2. **React開発に便利なツール**
   ```bash
   # Create React App
   npx create-react-app my-app
   
   # Vite (高速ビルドツール)
   npm create vite@latest my-app -- --template react
   
   # ESLint + Prettier (コード品質・フォーマット)
   npm install --save-dev eslint prettier
   ```

### 開発環境のセットアップ

#### Go APIプロジェクトの初期化
```bash
# プロジェクトディレクトリの作成
mkdir go-react-api && cd go-react-api
mkdir backend && cd backend

# Go モジュールの初期化
go mod init github.com/your-username/go-react-api

# 必要なパッケージのインストール
go get github.com/gin-gonic/gin
go get gorm.io/gorm
go get gorm.io/driver/postgres
go get github.com/joho/godotenv

# Air設定ファイル (.air.toml)
air init
```

#### React プロジェクトの初期化
```bash
# フロントエンドディレクトリに移動
cd ../
npx create-react-app frontend
cd frontend

# 必要なパッケージのインストール
npm install axios react-router-dom
npm install --save-dev prettier eslint-config-prettier
```

#### Docker環境のセットアップ

**docker-compose.yml**
```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      - DB_HOST=postgres
      - DB_USER=postgres
      - DB_PASSWORD=password
      - DB_NAME=mydb
    depends_on:
      - postgres
    volumes:
      - ./backend:/app
    command: air

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    command: npm start

  postgres:
    image: postgres:13
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: mydb
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

**backend/Dockerfile**
```dockerfile
FROM golang:1.19-alpine

WORKDIR /app

# Air for hot reloading
RUN go install github.com/cosmtrek/air@latest

COPY go.mod go.sum ./
RUN go mod download

COPY . .

CMD ["air"]
```

**frontend/Dockerfile**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### エディタ・IDE設定

#### VS Code拡張機能
- **Go関連:**
  - Go (Google公式)
  - Go Test Explorer
  - REST Client

- **React関連:**
  - ES7+ React/Redux/React-Native snippets
  - Bracket Pair Colorizer
  - Auto Rename Tag

- **共通:**
  - Prettier - Code formatter
  - ESLint
  - GitLens
  - Thunder Client (API テスト)

#### VS Code設定 (settings.json)
```json
{
    "go.formatTool": "goimports",
    "go.lintTool": "golangci-lint",
    "go.vetOnSave": "package",
    "editor.formatOnSave": true,
    "editor.codeActionsOnSave": {
        "source.fixAll.eslint": true
    },
    "prettier.singleQuote": true,
    "prettier.semi": true
}
```

### よく使うコマンド

#### Go開発
```bash
# プロジェクト実行
go run main.go

# ホットリロード実行
air

# テスト実行
go test ./...

# ビルド
go build -o bin/server ./cmd/server

# 依存関係の整理
go mod tidy

# フォーマット
go fmt ./...

# リント
golangci-lint run
```

#### React開発
```bash
# 開発サーバー起動
npm start

# ビルド
npm run build

# テスト実行
npm test

# 依存関係のインストール
npm install

# パッケージの追加
npm install package-name

# フォーマット
npx prettier --write .

# リント
npx eslint src/
```

### デバッグ・テスト

#### Go APIのテスト
```go
// user_test.go
package main

import (
    "bytes"
    "encoding/json"
    "net/http"
    "net/http/httptest"
    "testing"
    
    "github.com/gin-gonic/gin"
    "github.com/stretchr/testify/assert"
)

func TestGetUsers(t *testing.T) {
    gin.SetMode(gin.TestMode)
    r := gin.Default()
    r.GET("/users", getUsers)
    
    req, _ := http.NewRequest("GET", "/users", nil)
    w := httptest.NewRecorder()
    r.ServeHTTP(w, req)
    
    assert.Equal(t, http.StatusOK, w.Code)
    
    var response map[string]interface{}
    err := json.Unmarshal(w.Body.Bytes(), &response)
    assert.NoError(t, err)
    assert.Contains(t, response, "data")
}
```

#### React コンポーネントのテスト
```jsx
// UserList.test.jsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import UserList from './UserList';

// APIをモック
jest.mock('../services/userService', () => ({
    getUsers: jest.fn(() => 
        Promise.resolve({
            data: [
                { id: 1, name: 'Alice' },
                { id: 2, name: 'Bob' }
            ]
        })
    ),
}));

test('renders user list', async () => {
    render(<UserList />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    
    await waitFor(() => {
        expect(screen.getByText('Alice')).toBeInTheDocument();
        expect(screen.getByText('Bob')).toBeInTheDocument();
    });
});
```

---

## まとめ

このガイドでは、Go言語とReactを使ったAPI開発の基礎知識を包括的にまとめました。

### 学習のポイント
1. **Go言語の基礎をしっかりと理解する**
   - 基本文法、構造体、インターフェース
   - Goroutineと並行処理
   - エラーハンドリング

2. **HTTP API開発の理解**
   - RESTful API設計
   - net/httpやGinフレームワークの使い方
   - データベース連携

3. **React.jsの現代的な開発手法**
   - 関数コンポーネントとHooks
   - 状態管理とライフサイクル
   - API連携

4. **フルスタック開発のベストプラクティス**
   - プロジェクト構成
   - CORS対応
   - エラーハンドリング
   - テスト手法

### 次のステップ
- 実際に小さなプロジェクトを作成してみる
- 認証・認可の実装
- データベース設計とマイグレーション
- デプロイメント（Docker, AWS, Heroku等）
- パフォーマンス最適化

インターンでの成功をお祈りしています！何か質問があれば、いつでもお聞きください。