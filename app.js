const loadingScreen = document.getElementById('load');
const mainScreen = document.getElementById('main');
const dialog = document.getElementById('modal');
const enterButton = document.querySelector('.dialog-enter-button');
const balanceAmount = document.querySelector('.balance-amount');

const originalAmountInput  = document.querySelector('.original-amount');
const totalSpentText = document.querySelector('.total-spent');
const totalRemainingText = document.querySelector('.total-remaining');

const amountElements  = document.querySelectorAll('.amount');

const spentInputs = document.querySelectorAll('.spent-amount');
const remainingInputs  = document.querySelectorAll('.remaining-amount');

const expenseLists = document.querySelectorAll('.expense-list');
const addExpenseButton = document.querySelectorAll('.add-expense-button');


let allocations = [];
loadData();

setTimeout(() => {
    loadingScreen.style.opacity = 0;
    loadingScreen.style.display = 'none';
    mainScreen.style.opacity = 1;

    if(originalBudget.amount === 0){
        dialog.showModal();
    }
}, 1500);

liveFormatted(balanceAmount);
enterButton.addEventListener('click', () => {
    const originalAmount = balanceAmount.value;
    if(originalAmount){
        dialog.close();
        originalBudget.amount = parseNumericInput(editValue(originalAmount));   //save in data.js
        
        originalAmountInput.value = formatVND(originalBudget.amount);   //render in input
        calculations();
    }else{
        balanceAmount.focus();
    }
})

liveFormatted(originalAmountInput);

spentInputs.forEach((input) => {
    liveFormatted(input);
})

// document.body.addEventListener('click', (e) => {
//     const button = e.target.closest(".circle-button");

//     if(!button) return;

//     if(!button.hasAttribute('id')) makeInputDisabled(button);
// })

function parseNumericInput(value) {
    // Regular expression:
    // ^         -> Start of the string
    // \s*[1-9]\d*\s* -> any number starting with 1-9 followed by digits (prevents "05" and "0"), and allow space opional
    // $         -> End of the string (ensures no trailing letters, dots, or garbage)
    const numericRegex = /^\s*[1-9]\d*\s*$/;
    
    if (!numericRegex.test(value)) return null;

    const num = parseInt(value, 10);

    if (!Number.isSafeInteger(num)) {       //Number.isSafeInteger doesn't return number nor a parser, but a validator
        return null;
    }

    return num;
}

function formatVND(value) {
    const formatter = new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    });
    
    // Break down the formatted components into an array of tokens
    return formatter.formatToParts(value).map(part => {
        if (part.type === 'currency') {
            return 'đ'; // Replace the underlined ₫ with a clean 'đ'
        }

        return part.value;
    }).join('');
}

function editValue(value){
    const formattedValue = Array.from(value).map(digit => parseInt(digit));
    return formattedValue.filter(value => typeof value === 'number' && !isNaN(value)).join('');
}

function liveFormatted(input){
    input.addEventListener('input', () => {
        const value = editValue(input.value);
        const num = parseNumericInput(value);
        if(value.length && num !== null){
            // if(value.length > 7 && window.innerWidth <= 397) {
            //     input.style.setProperty('font-size', '90%', 'important');     //to set important, 'style.fontSize' doesn't work, use 'setProperty'.
            // }else{
            //     input.style.setProperty('font-size', 'medium', 'important');
            // }
            
            // if(value.length > 8 && window.innerWidth <= 397){
            //     input.style.setProperty('font-size', '80%', 'important');
            // }

            const dongValue = formatVND(num);
            
            input.value = dongValue;

            const currencyIndex = dongValue.indexOf('đ');
            const caretIndex = currencyIndex > 0 && /\s/.test(dongValue[currencyIndex - 1])
            ? currencyIndex - 1
            : currencyIndex;
            input.setSelectionRange(caretIndex, caretIndex);
        }else{
            input.value = '';
        }
    })
}

originalAmountInput.addEventListener('keyup', (event) => {
    if(event.key === 'Enter'){       
        const value = parseNumericInput(editValue(originalAmountInput.value));
        if(value && originalBudget.amount !== value){
            originalBudget.amount = value;
            calculations();
        }
    }else{
        return;        
    } 
})

function calculations(){
    const numberValue = parseNumericInput(editValue(originalAmountInput.value));
    if(numberValue === null) return;

    originalBudget.amount = numberValue;
    allocations = calculateAllocations(originalBudget.amount);
    budgetAllocation(allocations);

    data.forEach((category, index) => {
        updateRemainingDisplay(category, remainingInputs[index]);
    });

    updateTotal();
    saveData();
}

function calculateAllocations(value){
    return [
        value * 0.5,
        value * 0.3,
        value * 0.2
    ];
}

function budgetAllocation(allocations){
    allocations.forEach((amount, index) => {
        data[index].allocation = amount;
        amountElements[index].textContent = formatVND(amount);
    })
}

function updateSection(section, spentAmount, noteValue){
    const remaining = section.querySelector(".remaining-amount");
    const sectionID = section.id;
    const expenseObject = {
        amount: spentAmount,
        note: noteValue
    }

    const category = data.find(cate => cate.category === sectionID);
    if (!category) return;

    if (!Number.isSafeInteger(spentAmount) || spentAmount <= 0) return;

    category.expense.push(expenseObject);
    updateRemainingDisplay(category, remaining);
    updateTotal();
    saveData();
}

function saveData(){
    try{
        const savedData = {
            budget: originalBudget.amount,
            data: data.map(cate => {
                return {
                    category: cate.category,
                    expense: cate.expense,
                    remaining: cate.remaining
                }
            })
        };
        
        localStorage.setItem("expenseCalculator", JSON.stringify(savedData));
    }catch(error){
        alert('Unable to save data to local storage, try again later.');
    }
}

function loadData(){
    try{
        const saved = JSON.parse(localStorage.getItem('expenseCalculator'));
        const isValid =
            saved &&
            typeof saved === 'object' &&
            !Array.isArray(saved) &&
            Number.isSafeInteger(saved.budget) &&
            saved.budget >= 0 &&
            Array.isArray(saved.data) &&
            saved.data.length === data.length &&
            saved.data.every((category, index) =>
                category &&
                category.category === data[index].category &&
                Array.isArray(category.expense) &&
                category.expense.every(ele =>
                    ele &&
                    typeof ele === 'object' &&
                    Number.isSafeInteger(ele.amount) &&
                    ele.amount > 0 &&
                    typeof ele.note === 'string'
                )
            );

        if(!isValid) return;

        originalBudget.amount = saved.budget;
        saved.data.forEach((category, index) => {
            data[index].expense = category.expense;
        });

        if(originalBudget.amount > 0){
            originalAmountInput.value = formatVND(originalBudget.amount);
            calculations();
        }

        data.forEach((category) => {
            const section = document.getElementById(category.category);
            const expenseList = section.querySelector('.expense-list');

            category.expense.forEach((ele) => {
                const amount = ele.amount;
                const note = ele.note;

                const expenseBox = document.createElement('div');
                expenseBox.className = 'expense-box';
                expenseBox.classList.add('d-flex', 'justify-content-between', 'mb-2', 'pb-2', 'border-bottom');

                const noteText = document.createElement('p');
                noteText.className = 'note-text';
                noteText.textContent = note;

                const expenseText = document.createElement('p');
                expenseText.className = 'expense-text';
                expenseText.textContent = formatVND(amount);

                const icon = document.createElement('i');
                icon.className = 'delete-button fa-solid fa-x';
                icon.style.color = 'hsl(168, 69%, 20%)';
                expenseText.append(icon);
                expenseBox.append(noteText, expenseText);
                expenseList.append(expenseBox);
            });

            updateRemainingDisplay(
                category,
                section.querySelector('.remaining-amount')
            );
        });

        updateTotal();
    }catch(error){
        alert('Unable to restore data.');
    }
}

addNewExpense();
function addNewExpense(){
    addExpenseButton.forEach((button, index) => {
        button.addEventListener('click', () => {
            const input = button.parentElement.querySelector('.spent-amount');
            const section = button.closest("section");
            const note = button.parentElement.querySelector('.note-box');
            const amount = parseNumericInput(editValue(input.value));
            const noteValue = note.value;

            if(amount === null){
                input.focus();
                return;
            }

            if(originalBudget.amount === 0){
                dialog.showModal();
                return;
            }

            const expenseBox = document.createElement('div');
            expenseBox.className = 'expense-box';
            expenseBox.classList.add('d-flex', 'justify-content-between', 'mb-2', 'pb-2', 'border-bottom');

            const noteText = document.createElement('p');
            noteText.className = 'note-text';
            noteText.textContent = noteValue;

            const expenseText = document.createElement('p');
            expenseText.className = 'expense-text';
            expenseText.textContent = formatVND(amount);

            const icon = document.createElement('i');
            icon.className = 'delete-button fa-solid fa-x';
            icon.style.color = 'hsl(168, 69%, 20%)';

            if(section.id === 'save'){
                const totalSaved = document.querySelector('.total-saved');
                totalSaved.textContent = formatVND(amount);
            }

            expenseText.append(icon);
            expenseBox.append(noteText, expenseText);

            expenseLists[index].append(expenseBox);
            expenseLists[index].scrollTop = expenseLists[index].scrollHeight;
            updateSection(section, amount, noteValue);

            input.value = '';
            note.value = '';
        })
    })
}

// updateTotal();
function updateTotal(){
    const totalSpent = data.reduce((sum, category) => {
        return sum + category.expense.reduce((categorySum, expense) => {
            return categorySum + expense.amount;
        }, 0);
    }, 0);

    const totalRemaining = data.reduce((sum, category) => {
        if(category.expense.length === 0 && category.remaining === 0){
            return sum + category.allocation;
        }

        return sum + category.remaining;
    }, 0);

    totalSpentText.textContent = formatVND(totalSpent);
    totalRemainingText.textContent = formatVND(totalRemaining);
}

function updateRemainingDisplay(category, remaining){
    const totalSpentPerSection = category.expense.reduce((sum, expense) => sum + expense.amount, 0);
    const remainingAmount = category.allocation - totalSpentPerSection;
    category.remaining = remainingAmount;
    remaining.textContent = formatVND(category.remaining);

    const section = remaining.closest('section');
    const progressItem = section.querySelector('#progress-item');
    const progressText = section.querySelector('small');
    const spentPercent = category.allocation > 0
        ? Math.round((totalSpentPerSection / category.allocation) * 100)
        : 0;

    progressItem.style.width = `${Math.min(Math.max(spentPercent, 0), 100)}%`;
    progressText.textContent =
        `${formatVND(totalSpentPerSection)} of ${formatVND(category.allocation)} spent ${spentPercent}%`;
}

// function alertOverBudget(remaining, remainingInput){
//     if(remaining < 0){
//         remainingInput.style.background = 'linear-gradient(135deg, #dd8c96, #eb507c)';
//         remainingInput.style.color = 'var(--bg-page)';
//     }else{
//         remainingInput.style.background = 'none';
//         remainingInput.style.color = 'var(--primary-deep)';
//         remainingInput.style.backgroundColor = '#fde2ec';
//     }
// }