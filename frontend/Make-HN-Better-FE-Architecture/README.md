# Make HN Better — Frontend

Frontend ReactJS + TypeScript + Vite, tổ chức đúng kiến trúc đã thống nhất.

## Chạy dự án

```bash
cp .env.example .env
npm install
npm run dev
```

## Kiến trúc

```text
src/
├── assets/
├── components/
│   ├── common/
│   ├── layout/
│   ├── ui/
│   ├── forms/
│   └── map/
├── pages/
│   ├── Home/
│   ├── Login/
│   ├── Register/
│   ├── CreateReport/
│   ├── MyReports/
│   ├── StaffTasks/
│   ├── Dashboard/
│   ├── AdminReports/
│   └── NotFound/
├── routes/
├── services/
├── hooks/
├── utils/
├── constants/
├── types/
├── store/
├── styles/
├── App.tsx
├── main.tsx
└── index.css
```

Mọi request đi qua `src/services/api.ts`; component không gọi axios/fetch trực tiếp.
