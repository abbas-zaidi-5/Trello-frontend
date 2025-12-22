# ICP Scoring Web App MVP

A web application that allows users to input their company details and target companies, then receive an ICP (Ideal Customer Profile) score out of 5. Users can train and refine the scoring logic through guidance rules, product specifications, and case study uploads.

## Features

### Core Functionality
- ✅ User registration and authentication
- ✅ Company information input (user company and target company)
- ✅ ICP score generation (0-5 scale)
- ✅ Results display with confidence indicators
- ✅ Positive and negative factors display
- ✅ Detailed reasoning for scores

### Training & Refinement
- ✅ Add custom guidance rules through descriptions
- ✅ Specify employee count thresholds
- ✅ Specify number of offices thresholds
- ✅ Prioritize or avoid specific industries
- ✅ Define specific product/service focus
- ✅ Re-run scoring after adding guidance

### Case Studies
- ✅ Upload case studies in PDF or DOCX format
- ✅ Support multiple case study uploads
- ✅ Extract text content from case studies
- ✅ Remove uploaded case studies
- ✅ Case studies influence scoring logic

### Bulk Scoring
- ✅ Upload CSV file with multiple companies
- ✅ Score all companies at once
- ✅ View results in table format
- ✅ Navigate to detailed results for each company

## Tech Stack

### Backend
- FastAPI (Python)
- SQLAlchemy (ORM)
- SQLite (database, can be upgraded to PostgreSQL)
- JWT authentication
- OpenAI API integration (optional, falls back to mock scoring)

### Frontend
- React 19
- TypeScript
- Tailwind CSS
- React Router
- PapaParse (CSV parsing)

## Setup Instructions

### Option 1: Docker Setup (Recommended)

The easiest way to set up PostgreSQL is using Docker:

1. **Start PostgreSQL and pgAdmin:**
   ```bash
   docker-compose up -d
   ```

2. **Access pgAdmin:**
   - Open http://localhost:5050
   - Login: `admin@admin.com` / `admin`
   - Connect to database: `postgres` / `postgres` / `icp_scoring`

3. **Update backend `.env`:**
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/icp_scoring
   ```

See `DOCKER_SETUP.md` for detailed Docker instructions.

### Backend Setup

1. Navigate to the backend directory:
```bash
cd trello-backend
```

2. Activate the virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file:
```bash
# Copy the example file
cp .env.example .env
```

5. Edit `.env` and add your configuration:
```
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///./icp_scoring.db
OPENAI_API_KEY=your-openai-api-key-optional
```

6. Run the backend server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd trello-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```
REACT_APP_API_URL=http://localhost:8000
```

4. Start the development server:
```bash
npm start
```

The app will be available at `http://localhost:3000`

## Usage

### First Time Setup

1. Register a new account
2. On the landing page, enter:
   - Your company name
   - Your company website (optional)
   - Product or service being sold
   - Target company name
   - Target company website (optional)
3. Click "Generate ICP Score"
4. View results with score, confidence, and factors

### Refining Scoring Logic

1. Navigate to "Refine Logic" from the menu
2. Add guidance rules:
   - Custom descriptions
   - Employee count thresholds
   - Office count thresholds
   - Industries to prioritize
   - Industries to avoid
3. Rules will be applied to future scoring

### Uploading Case Studies

1. Navigate to "Case Studies" from the menu
2. Upload PDF or DOCX files
3. Case studies will be analyzed and influence scoring
4. You can delete case studies at any time

### Bulk Scoring

1. Navigate to "Bulk Score" from the menu
2. Prepare a CSV file with columns:
   - `company_name` or `Company Name` (required)
   - `company_website` or `Company Website` (optional)
3. Upload the CSV file
4. View results in table format
5. Click "View Details" for any company to see full results

## Project Structure

```
trello/
├── trello-backend/
│   ├── app/
│   │   ├── routers/        # API route handlers
│   │   ├── services/        # Business logic (ICP scoring, file processing)
│   │   ├── models.py        # Database models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── database.py      # Database configuration
│   │   └── auth.py          # Authentication utilities
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── README.md
├── trello-frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── contexts/        # React contexts (Auth)
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service layer
│   │   └── App.tsx          # Main app component
│   ├── package.json
│   └── README.md
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Companies
- `POST /api/companies/user-company` - Create/update user company
- `GET /api/companies/user-company` - Get user company

### ICP Scores
- `POST /api/icp-scores/` - Generate ICP score
- `GET /api/icp-scores/` - Get all scores for user
- `GET /api/icp-scores/{id}` - Get specific score
- `POST /api/icp-scores/bulk` - Bulk score companies

### Case Studies
- `POST /api/case-studies/` - Upload case study
- `GET /api/case-studies/` - Get all case studies
- `DELETE /api/case-studies/{id}` - Delete case study

### Guidance Rules
- `POST /api/guidance/` - Create guidance rule
- `GET /api/guidance/` - Get all rules
- `PUT /api/guidance/{id}` - Update rule
- `DELETE /api/guidance/{id}` - Delete rule

## Notes

- The application uses SQLite by default for easy setup. For production, consider using PostgreSQL.
- OpenAI API key is optional. If not provided, the system will use mock scoring.
- All file uploads are stored in the `uploads/case_studies` directory.
- JWT tokens expire after 30 days.

## Future Enhancements

- Company data enrichment from external APIs
- More sophisticated AI scoring models
- Export results to CSV/PDF
- Historical score tracking and trends
- Team collaboration features
- Advanced analytics dashboard

