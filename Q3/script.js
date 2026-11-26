const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
 
// each task: { text: "...", done: true/false }
let tasks = [];
 
function render() {
  taskList.innerHTML = '';
 
  tasks.forEach(function (task, index) {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');
 
    // checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', function () {
      tasks[index].done = checkbox.checked;
      render();
    });
 
    // task text
    const span = document.createElement('span');
    span.className = 'text';
    span.textContent = task.text;
 
    // move up
    const upBtn = document.createElement('button');
    upBtn.textContent = '↑';
    upBtn.title = 'Move up';
    upBtn.disabled = (index === 0);
    upBtn.addEventListener('click', function () {
      const temp = tasks[index - 1];
      tasks[index - 1] = tasks[index];
      tasks[index] = temp;
      render();
    });
 
    // move down
    const downBtn = document.createElement('button');
    downBtn.textContent = '↓';
    downBtn.title = 'Move down';
    downBtn.disabled = (index === tasks.length - 1);
    downBtn.addEventListener('click', function () {
      const temp = tasks[index + 1];
      tasks[index + 1] = tasks[index];
      tasks[index] = temp;
      render();
    });
 
    // delete
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.className = 'del';
    delBtn.addEventListener('click', function () {
      tasks.splice(index, 1);
      render();
    });
 
    li.append(checkbox, span, upBtn, downBtn, delBtn);
    taskList.appendChild(li);
  });
}
 
function addTask() {
  const text = taskInput.value.trim();
  if (text === '') {
    alert('Please enter a task');
    return;
  }
  tasks.push({ text: text, done: false });
  taskInput.value = '';
  taskInput.focus();
  render();
}
 
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') addTask();
});
 
render();
