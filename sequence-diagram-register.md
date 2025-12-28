# Sequence Diagram - Fitur Register
## Menggunakan Teori Satzinger (Actor-Boundary-Control-Entity)

### Komponen Diagram:

#### Actor
- **User**: Pengguna yang melakukan registrasi

#### Boundary
- **SignupPage**: Halaman UI untuk form registrasi (React Native component)

#### Control
- **useSignup**: Custom hook yang mengatur logic registrasi
- **signupSchema**: Schema validasi menggunakan Zod
- **useForm**: React Hook Form untuk form management
- **Router**: Expo Router untuk navigasi

#### Entity
- **Supabase Auth**: Service autentikasi Supabase (mengelola user authentication)
- **Supabase Database**: Database untuk menyimpan data user (PostgreSQL)

---

## Alur Proses Register (Detail):

### Phase 1: Initialization
1. User membuka halaman Signup
2. SignupPage menginisialisasi useSignup hook
3. useSignup memanggil useForm dengan signupSchema
4. useForm memuat signupSchema untuk validasi
5. useForm mengembalikan form control object (control, handleSubmit, errors, watch)
6. SignupPage menerima form hooks dan siap menerima input

### Phase 2: User Input Form
Untuk setiap field (email, username, password, confirm):
1. User mengisi input field
2. SignupPage memanggil Controller onChange
3. useSignup mengupdate form state melalui useForm
4. useSignup menggunakan watch() untuk mendapatkan nilai real-time
5. SignupPage menampilkan nilai yang diinput user

**Detail Input:**
- **Email**: Input email dengan validasi format
- **Username**: Input username (harus diisi)
- **Password**: Input password dengan secureTextEntry
- **Confirm Password**: Input konfirmasi password dengan secureTextEntry

### Phase 3: Form Submission
1. User klik tombol "Buat Akun"
2. SignupPage memanggil handleSubmit(handleSignup)
3. useSignup memicu validasi form

### Phase 4: Form Validation
1. useSignup memanggil useForm untuk trigger validation
2. useForm memvalidasi dengan signupSchema:
   - **Validasi format email**: `z.string().email("Email format not valid")`
   - **Validasi field tidak kosong**: `z.string().nonempty("Email/Username/Password must be filled")`
   - **Validasi password match**: `refine((data) => data.password === data.confirm, { message: "Password tidak sama" })`

**Alternatif:**
- **Jika validasi gagal**: 
  - useSignup mengembalikan errors object
  - SignupPage menampilkan error message di bawah setiap input field
  - User dapat memperbaiki input
  
- **Jika validasi berhasil**:
  - useSignup memanggil handleSignup(data: SignupInput)
  - Lanjut ke proses berikutnya

### Phase 5: Check Email Existence
1. useSignup melakukan query ke Supabase Database:
   ```sql
   SELECT id FROM users WHERE email = data.email
   ```
2. Supabase Database mengeksekusi query
3. Database mengembalikan `{ data: existingUser, error: checkError }`

**Alternatif:**
- **Jika email sudah terdaftar (existingUser != null)**:
  - useSignup menghentikan proses (return)
  - SignupPage menampilkan alert "Email sudah terdaftar"
  - User harus menggunakan email lain
  
- **Jika email belum terdaftar (existingUser == null)**:
  - Lanjut ke proses create auth user

### Phase 6: Create Auth User
1. useSignup memanggil Supabase Auth: `signUp({ email, password })`
2. Supabase Auth melakukan:
   - Membuat authentication user
   - Generate unique user ID
   - Hash password untuk keamanan
3. Supabase Auth mengembalikan `{ data: authData, error: signUpError }`

**Alternatif:**
- **Jika signup gagal (signUpError != null)**:
  - useSignup log error ke console
  - useSignup menghentikan proses
  - SignupPage menampilkan alert dengan error message dari Supabase
  - User dapat mencoba lagi
  
- **Jika signup berhasil (signUpError == null)**:
  - useSignup mengekstrak `user = authData.user`
  
  **Sub-alternatif:**
  - **Jika user is null**:
    - useSignup menghentikan proses
    - SignupPage menampilkan alert "Gagal dalam pembuatan user"
    
  - **Jika user is not null**:
    - Lanjut ke proses insert data ke database

### Phase 7: Insert User Data to Database
1. useSignup melakukan INSERT ke Supabase Database:
   ```sql
   INSERT INTO users VALUES (
     id: user.id,
     email: data.email,
     username: data.username,
     password: data.password,
     picture: null,
     access_rank: 0
   )
   ```
2. Supabase Database:
   - Memvalidasi data
   - Menyimpan record ke tabel users
3. Database mengembalikan `{ error: insertError }`

**Alternatif:**
- **Jika insert gagal (insertError != null)**:
  - useSignup log error ke console
  - useSignup menghentikan proses
  - SignupPage menampilkan alert "Failed to save user data"
  - User dapat mencoba lagi
  
- **Jika insert berhasil (insertError == null)**:
  - Lanjut ke success flow

### Phase 8: Success Flow
1. useSignup menampilkan alert "Account berhasil dibuat!"
2. useSignup memanggil Router: `router.replace("/(auth)/(login)/page")`
3. Router melakukan navigasi ke halaman login
4. SignupPage menampilkan alert success
5. User di-redirect ke halaman Login
6. Proses registrasi selesai

---

## Error Handling:

### Try-Catch Block
Jika terjadi exception di dalam try block:
- Catch block akan menangkap error
- Log error: `console.log("Firebase Error: ", err)`
- Tampilkan alert: "Failed to create account"

### Error Types:
1. **Validation Error**: 
   - Ditampilkan di form untuk setiap field yang error
   - User dapat langsung memperbaiki

2. **Email Already Exists**: 
   - Alert "Email sudah terdaftar"
   - User harus menggunakan email lain

3. **Auth Signup Error**: 
   - Alert dengan error message dari Supabase
   - Bisa berupa: password terlalu pendek, email tidak valid, dll

4. **User Creation Failed**: 
   - Alert "Gagal dalam pembuatan user"
   - Terjadi jika authData.user is null

5. **Database Insert Error**: 
   - Alert "Failed to save user data"
   - Terjadi jika insert ke database gagal

6. **General Exception**: 
   - Alert "Failed to create account"
   - Terjadi jika ada exception yang tidak terduga

---

## Success Criteria:

Registrasi dianggap berhasil jika:
1. ✅ Validasi form berhasil (semua field valid)
2. ✅ Email belum terdaftar di database
3. ✅ Auth user berhasil dibuat di Supabase Auth
4. ✅ User object berhasil di-extract dari authData
5. ✅ Data user berhasil disimpan ke tabel users
6. ✅ User di-redirect ke halaman login

---

## Data Flow:

**Input Data:**
- email: string
- username: string
- password: string
- confirm: string

**Output Data:**
- User record di Supabase Auth
- User record di Supabase Database dengan:
  - id: dari auth user
  - email: dari input
  - username: dari input
  - password: dari input (plain, akan di-hash di auth)
  - picture: null (default)
  - access_rank: 0 (default user)

---

## Notes:

- Password disimpan dalam plain text di database (tidak direkomendasikan untuk production)
- Password di-hash oleh Supabase Auth untuk authentication
- Access rank 0 = regular user, 1 = admin
- Picture default null, bisa di-update nanti di profile
- Setelah registrasi berhasil, user harus login untuk menggunakan aplikasi
