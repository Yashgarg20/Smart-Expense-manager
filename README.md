# 💰 Smart Expense Manager

A modern and responsive web application built using **HTML, CSS, and JavaScript** to help users manage their daily expenses efficiently. The application allows users to add, edit, delete, filter, and visualize expenses while maintaining persistent storage using the browser's localStorage.

---

# 📌 Features

## ✅ Expense Management

* Add new expenses with:

  * Title
  * Amount
  * Date
  * Category
  * Optional receipt upload
* Edit existing expenses
* Delete expenses dynamically

## ✅ Budget Tracking

* Set monthly budget goals
* Displays:

  * Total spending
  * Current month spending
  * Remaining budget
  * Exceeded amount warning

## ✅ Expense Filtering

* Search expenses by title
* Filter by category
* Filter by date range

## ✅ Data Visualization

* Pie chart for category-wise spending
* Bar chart for monthly expense trends
* Implemented using Chart.js

## ✅ CSV Import & Export

* Export all expenses as CSV
* Import expenses from CSV files
* Supports proper CSV parsing and formatting

## ✅ Receipt Upload & Preview

* Upload receipt images
* Image compression using Canvas API
* Lightbox preview for uploaded receipts

## ✅ Theme Support

* Dark mode / Light mode toggle
* Theme preference stored in localStorage

## ✅ Persistent Storage

* Uses localStorage to store expense data
* Data remains even after page refresh or browser restart

---

# 🛠️ Technologies Used

| Technology       | Purpose                      |
| ---------------- | ---------------------------- |
| HTML5            | Structure of the application |
| CSS3             | Styling and responsive UI    |
| JavaScript (ES6) | Application logic            |
| Chart.js         | Data visualization           |
| localStorage     | Client-side data persistence |

---

# 📂 Project Structure

```text
Smart-Expense-Manager/
│
├── index.html      # Main HTML file
├── style.css       # Styling and themes
├── app.js          # Application logic
└── README.md       # Project documentation
```

---

# 🚀 How the Application Works

## 1. Application Initialization

When the application loads:

* Expense data is fetched from localStorage
* Budget and theme settings are restored
* Charts and expense lists are rendered dynamically

```js
let expenses = JSON.parse(localStorage.getItem("expenses_v2") || "[]");
render();
```

---

## 2. Adding an Expense

Users enter expense details through the form.

### Flow:

1. Validate user input
2. Create expense object
3. Store in expenses array
4. Save in localStorage
5. Update UI and charts

```js
expenses.unshift({
  id,
  title,
  amount,
  date,
  category,
  receipt
});
```

---

## 3. Editing an Expense

* Existing expense data is loaded into the form
* `editingId` is used to identify the expense
* The selected object is updated instead of creating a new one

```js
form.dataset.editingId = exp.id;
```

---

## 4. Deleting an Expense

Removes the selected expense from the array and updates localStorage.

```js
expenses = expenses.filter(x => x.id !== id);
```

---

## 5. Budget Tracking

The application calculates monthly expenses and compares them with the user-defined budget.

```js
if (monthTotal > budgetGoal)
```

Displays:

* Remaining amount
* Or exceeded warning

---

## 6. Filtering and Searching

Users can:

* Search by expense title
* Filter by category
* Filter by start and end date

```js
expenses.filter((e) => {
  if (cat) return e.category === cat;
});
```

---

## 7. CSV Import & Export

### Export CSV

Converts expense data into CSV format and downloads the file.

```js
const blob = new Blob([csv], { type: "text/csv" });
```

### Import CSV

Reads CSV files using FileReader and converts rows into expense objects.

```js
reader.readAsText(file);
```

---

## 8. Charts and Visualization

Implemented using Chart.js.

### Pie Chart

Shows category-wise expense distribution.

### Bar Chart

Shows monthly spending trends.

```js
new Chart(ctx, {
  type: "pie"
});
```

---

## 9. Image Upload & Compression

* Receipt images are uploaded using FileReader
* Images are compressed using Canvas API
* Stored in Base64 format

```js
canvas.toDataURL("image/jpeg", 0.8);
```

---

## 10. Theme Toggle

Switch between dark and light mode.

```js
document.body.classList.toggle("dark");
```

Theme preference is stored in localStorage.

---

# 🔐 Security Measures

The project includes basic XSS protection by escaping HTML before rendering user input.

```js
escapeHtml()
```

---

# ⚠️ Challenges Faced

| Challenge                      | Solution                                  |
| ------------------------------ | ----------------------------------------- |
| Charts not rendering correctly | Fixed date formatting and filtering logic |
| CSV parsing with commas        | Implemented custom CSV parser             |
| Large image sizes              | Used Canvas API for image compression     |
| Handling add/edit states       | Used `editingId` flag                     |
| Data persistence               | Implemented localStorage                  |

---

# 📈 Future Enhancements

* Add backend using Node.js and Express.js
* Store data in MongoDB
* Add user authentication
* Convert frontend to React.js
* Add AI-based spending analysis
* Cloud storage for receipts
* Push notifications for budget alerts

---

# 🎯 Learning Outcomes

This project helped in understanding:

* DOM manipulation
* Event handling
* localStorage
* Dynamic rendering
* File handling
* CSV parsing
* Data visualization
* Responsive UI design
* JavaScript array methods (`map`, `filter`, `reduce`)

---

# 📷 Screenshots

> Add screenshots of your application here.

---

# ▶️ How to Run the Project

1. Download or clone the repository
2. Open the project folder
3. Run `index.html` in any browser

---

# 👨‍💻 Author

**Yash Garg**

---

# 📄 License

This project is for educational and learning purposes.
