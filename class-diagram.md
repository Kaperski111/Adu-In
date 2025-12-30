# Class Diagram - Adu-In Application

## Model / Entity Classes

### User
- `id: string`
- `email: string`
- `username: string`
- `password: string`
- `profilePictureUrl: string`
- `accessRank: string`

### Location
- `latitude: number`
- `longitude: number`

### LaporanStatus (Enum)
- `PENDING`
- `ON_PROGRESS`
- `DONE`

### Report
- `id: string`
- `namaPelapor: string`
- `judul: string`
- `location: Location`
- `alamat: string`
- `tanggal: string`
- `deskripsi: string`
- `imageUrl: string`
- `status: LaporanStatus`

### CreateReportInput
- `namaPelapor: string`
- `judul: string`
- `deskripsi: string`
- `imageUrl: string`
- `location: Location`
- `alamat?: string` (optional)

### UpdateReportInput
- `namaPelapor?: string` (optional)
- `judul?: string` (optional)
- `deskripsi?: string` (optional)
- `status?: LaporanStatus` (optional)
- `imageUrl?: string` (optional)

### AccUpdateReportInput
- `namaPelapor?: string`
- `judul?: string`
- `deskripsi?: string`
- `statusLama?: LaporanStatus`
- `statusBaru?: LaporanStatus`
- `imageUrlLama?: string`
- `imageUrlBaru?: string`

### AccUpdateReport
- `id: string`
- `namaPelapor: string`
- `judul: string`
- `location: Location`
- `alamat: string`
- `tanggal: string`
- `deskripsi: string`
- `imageUrlLama: string`
- `imageUrlBaru: string`
- `statusLama: LaporanStatus`
- `statusBaru: LaporanStatus`

### LoginInput
- `email: string`
- `password: string`

### SignupInput
- `email: string`
- `username: string`
- `password: string`
- `confirm: string`

### TabType (Enum)
- `home`
- `report`
- `history`
- `user`
- `update`

## Service Classes

### MapService
- `requestPermission(): Promise<void>`
- `getCurrentLocation(): Promise<LocationObject>`

### SupabaseClient
- `auth: AuthClient`
- `storage: StorageClient`
- `from(table: string): QueryBuilder`

## Custom Hooks (Service Layer)

### useLogin
- `validateLogin(data: LoginInput): Promise<void>`
- `control: Control`
- `handleSubmit: Function`
- `setValue: Function`
- `errors: FieldErrors`

### useSignup
- `handleSignup(data: SignupInput): Promise<void>`
- `control: Control`
- `handleSubmit: Function`
- `setValue: Function`
- `errors: FieldErrors`
- `email: string`
- `username: string`
- `password: string`
- `confirm: string`

### useAddReport
- `handleSubmit(): Promise<void>`
- `takePhoto(): Promise<void>`
- `retakePhoto(): void`
- `setNamaPelapor(value: string): void`
- `setJudul(value: string): void`
- `setDeskripsi(value: string): void`
- `handleCloseModal(): void`
- `handleCloseSameReportModal(): void`
- `imageUri: string | null`
- `namaPelapor: string`
- `judul: string`
- `deskripsi: string`
- `isSubmitting: boolean`
- `isFormValid: boolean`
- `showSuccessModal: boolean`
- `showSameReportModal: boolean`

### useMap (useHomepage)
- `fetchReports(): Promise<void>`
- `searchPlaces(query: string): Promise<void>`
- `getPlaceDetails(placeId: string): Promise<PlaceDetails | null>`
- `getDirections(origin: {latitude: number, longitude: number}, destination: {latitude: number, longitude: number}): Promise<RouteData | null>`
- `onSearchChange(text: string): void`
- `resetActiveTab(): void`
- `onTabPress(tab: TabType): void`
- `setSelectedReport(report: Report | null): void`
- `setZoomLevel(level: number): void`
- `getZoomDelta(km: number): number`
- `checkIsAdmin(): Promise<void>`
- `handleRegionChangeComplete(region: Region): void`
- `zoomToUserLocation(): void`
- `location: Location | null`
- `allReports: Report[]`
- `selectedReport: Report | null`
- `zoomLevel: number`
- `loading: boolean`
- `placeSuggestions: PlaceSuggestion[]`
- `isSearching: boolean`
- `selectedPlaceLocation: PlaceLocation | null`
- `routeData: RouteData | null`
- `isAdmin: boolean`
- `isUserLocationVisible: boolean`

### useProfile
- `loadUser(): Promise<void>`
- `goToEdit(): void`
- `goToChangePassword(): void`
- `logout(): Promise<void>`
- `checkIsAdmin(): Promise<void>`
- `onTabPress(tab: TabType): void`
- `control: Control`
- `loading: boolean`
- `activeTab: TabType`
- `isAdmin: boolean`

### useEditProfile
- `loadUser(): Promise<void>`
- `resolveUpdate(): Promise<void>`
- `pickImage(): Promise<void>`
- `uploadImageToSupabase(uri: string, userId: string): Promise<string | null>`
- `backToMain(): void`
- `control: Control`
- `loading: boolean`
- `imageFile: string | null`

### useChangePassword
- `loadUser(): Promise<void>`
- `resolveUpdate(): Promise<void>`
- `backToProfile(): void`
- `control: Control`
- `loading: boolean`

### useReportDetail
- `fetchReport(): Promise<void>`
- `updateReport(): Promise<void>`
- `takePhoto(): Promise<void>`
- `cancelEdit(): void`
- `setForm(form: UpdateReportInput): void`
- `setIsEditing(editing: boolean): void`
- `laporan: Report | null`
- `loading: boolean`
- `uploadingImage: boolean`
- `isEditing: boolean`
- `form: UpdateReportInput`

### useReportHistory
- `fetchData(): Promise<void>`
- `deleteReport(): Promise<void>`
- `checkIsAdmin(): Promise<void>`
- `onTabPress(tab: TabType): void`
- `setSelectedId(id: number | null): void`
- `setShowConfirm(show: boolean): void`
- `setShowSuccess(show: boolean): void`
- `setIsDeleteMode(mode: boolean): void`
- `setIsSelf(self: boolean): void`
- `data: Report[]`
- `loading: boolean`
- `activeTab: TabType`
- `showConfirm: boolean`
- `showSuccess: boolean`
- `selectedId: number | null`
- `isDeleteMode: boolean`
- `isAdmin: boolean`
- `isSelf: boolean`

### useAccUpdate
- `fetchData(): Promise<void>`
- `onTabPress(tab: TabType): void`
- `data: AccUpdateReport[]`
- `loading: boolean`
- `activeTab: TabType`

### useAccUpdateDetail
- `fetchData(): Promise<void>`
- `approveUpdate(): Promise<void>`
- `rejectUpdate(): Promise<void>`
- `setForm(form: AccUpdateReportInput): void`
- `laporan: AccUpdateReport | null`
- `loading: boolean`
- `form: AccUpdateReportInput`

## Component Classes

### ReportCard
- `id: string`
- `judul: string`
- `imageUrl: string`
- `status: LaporanStatus`
- `tanggal: string`
- `alamat: string`
- `namaPelapor: string`
- `location: Location`
- `deskripsi: string`
- `onPress?: Function`

### BottomNavBar
- `activeTab: TabType`
- `onTabPress(tab: TabType): void`

### BottomNavBarAdmin
- `activeTab: TabType`
- `onTabPress(tab: TabType): void`

### SuccessModal
- `visible: boolean`
- `message: string`
- `onClose(): void`

### SameReportFailModal
- `visible: boolean`
- `message: string`
- `onClose(): void`

## Relationships

- **Report** contains **Location** (1:1 composition)
- **Report** has **LaporanStatus** (1:1 association)
- **Report** created by **User** (1:1 association)
- **CreateReportInput** creates **Report** (dependency)
- **UpdateReportInput** updates **Report** (dependency)
- **AccUpdateReport** contains **Location** (1:1 composition)
- **AccUpdateReport** has two **LaporanStatus** (old & new)

- **MapService** uses **Location**
- **SupabaseClient** manages **User** and **Report**

- All custom hooks use **SupabaseClient**
- **useAddReport** and **useMap** use **MapService**
- **useAddReport** creates **CreateReportInput**
- **useMap** manages **Report**
- **useProfile** and **useEditProfile** manage **User**
- **useReportDetail** manages **Report** and uses **UpdateReportInput**
- **useReportHistory** manages **Report**
- **useAccUpdate** and **useAccUpdateDetail** manage **AccUpdateReport**
- **useLogin** uses **LoginInput**
- **useSignup** uses **SignupInput**
- Multiple hooks use **TabType** enum

- **ReportCard** displays **Report**
- **BottomNavBar** and **BottomNavBarAdmin** use **TabType**
- **SuccessModal** and **SameReportFailModal** used by **useAddReport**
