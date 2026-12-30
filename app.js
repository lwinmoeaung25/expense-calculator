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
// loadData();

setTimeout(() => {
    // loadingScreen.style.opacity = 0;
    // loadingScreen.style.display = 'none';
    mainScreen.style.opacity = 1;
    dialog.showModal();
}, 1500);

liveFormatted(balanceAmount);
enterButton.addEventListener('click', () => {
    const originalAmount = balanceAmount.value;
    if(originalAmount){
        dialog.close();
        originalBudget.amount = parseNumericInput(editValue(originalAmount));   //save in data.js
        console.log(originalBudget);
        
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

// originalAmountInput.addEventListener('keydown', (event) => {
    
//     if(event.key = 'Enter'){
//         const value = parseNumericInput(editValue(originalAmountInput.value));
//         console.log(value);
//         if(value && originalBudget.amount !== value){
//             originalBudget.amount = value;
//         }
        
//     }

//     const sections = document.querySelectorAll('section');
    
//     if(value){
//         if(originalBudget.amount !== value){
//             originalBudget.amount = value;
//             siblingInput.disabled = true;
//             setButtonIcon(button, true);

//             warningText.textContent = '';
//             siblingInput.style.borderColor = '';
            
//             calculations();
//             saveData();

//             sections.forEach(section => {
//                 updateSection(section);
//             })
//         }else{
//             siblingInput.disabled = true;
//             originalBudget.amount = value;
            
//             calculations();
//             saveData();
    
//             siblingInput.value = formatVND(value);
//             setButtonIcon(button, true);

//             warningText.textContent = '';
//             siblingInput.style.borderColor = '';
    
//             updateTotal();
//         }
//     }else{
//         siblingInput.focus();
//         siblingInput.value = '';
//     }
// })

function calculations(){
    const numberValue = editValue(originalAmountInput.value);
    allocations = calculateAllocations(numberValue);
    budgetAllocation(allocations);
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
    console.log(data);
}

// function makeInputDisabled(button){
//     const siblingInput = button.previousElementSibling;
//     const section = button.closest("section");
//     const icon = button.querySelector('i');

//     if(icon.classList.contains('fa-circle-check')){
//         siblingInput.disabled = false;
//         siblingInput.value = editValue(siblingInput.value);

//         setButtonIcon(button, false);
//         siblingInput.focus();

//         return;
//     }
    
//     const value = editValue(siblingInput.value);
//     if(value){
//         if(originalAmountInput.disabled){
//             siblingInput.disabled = true;
//             setButtonIcon(button, true);
//             updateSection(section);
//         }else{
//             originalAmountInput.style.borderColor = 'red';
//             warningText.innerHTML = '<i class="fa-solid fa-exclamation"></i>' + 'Please enter your balance first.';
//         }
//     }else{
//         siblingInput.focus();
//         siblingInput.value = '';
//     }
// }

function updateSection(section, spentAmount){
    const remaining = section.querySelector(".remaining-amount");
    const sectionID = section.id;
    
    const category = data.find(cate => cate.category === sectionID);
    category.expense.push(parseNumericInput(editValue(spentAmount)));

    console.log(data);
    updateRemainingDisplay(category, remaining);
    saveData();
    // updateTotal();
    console.log(localStorage.getItem("expenseCalculator"));
}

function saveData(){
    try{
        const savedData = {
            budget: originalBudget.amount,
            data: data.map(cate => {
                return {
                    category: cate.category,
                    expense: cate.expense
                }
            })
        };
        
        localStorage.setItem("expenseCalculator", JSON.stringify(savedData));
    }catch(error){
        alert('Unable to save data to local storage, try again later.');
    }
}

// function loadData(){
//     try{
//         const getData = JSON.parse(localStorage.getItem('expenseCalculator'));
//         const isValid = getData !== null &&
//                         typeof getData === 'object' &&
//                         !Array.isArray(getData) &&
//                         Number.isSafeInteger(getData.budget) &&
//                         getData.budget >= 0

//         if(!isValid) return ;
        
//         const saveCategories = getData.data;

//         const allCategoriesValid = 
//             Array.isArray(saveCategories) &&
//             saveCategories.length === data.length &&
//             saveCategories.every((cate, index) => 
//                 cate &&
//                 cate.category === data[index].category &&
//                 Array.isArray(cate.expense) &&
//                 cate.expense.every(value =>
//                     Number.isSafeInteger(value) && value > 0
//                 )
//             );
        
//         if (!allCategoriesValid) {
//             alert("Saved data is invalid. Starting with an empty budget.");
//             return;
//         }
            
//         originalBudget.amount = getData.budget;

//         saveCategories.forEach((cate, index) => {
//             data[index].expense = cate.expense;
//         })

//         if(originalBudget.amount > 0){
//             originalAmountInput.value = formatVND(originalBudget.amount);

//             // const value = editValue(originalBudget);

//             // if(value.length >= 8 && window.innerWidth <= 397){
//             //     originalAmountInput.style.setProperty('font-size', '80%', 'important');
//             // }

//             // if(value.length > 7 && window.innerWidth <= 397) {
//             //     originalAmountInput.style.setProperty('font-size', 'x-small', 'important');     //to set important, 'style.fontSize' doesn't work, use 'setProperty'.
//             // }else{
//             //     originalAmountInput.style.setProperty('font-size', 'x-small', 'important');
//             // }

//             originalAmountInput.disabled = true;
//             calculations();
//             setButtonIcon(originalAmountButton, true);
//         }

//         data.forEach((cate) => {
//             const section = document.querySelector(`section.${cate.category}`);
//             const expenseList = section.querySelector('.expense-list');
//             const existingBoxes = expenseList.querySelectorAll('.input-box');
//             const remainingInput = section.querySelector('.remaining-amount');
//             const expenseArray = Array.isArray(cate.expense) ? cate.expense : [];

//             existingBoxes.forEach(box => {
//                 const input = box.querySelector('.spent-amount');
//                 if (input && input.value.trim() === '') box.remove(); 
//             });
            
//             expenseArray.forEach((amount, index) => {
//                 const inputBox = document.createElement('div');
//                 inputBox.className = 'input-box';
//                 inputBox.style.margin = '8px 0 0 0';

//                 const input = document.createElement('input');
//                 input.type = "text";
//                 input.className = "spent-amount";
//                 input.classList.add('rounded-3', 'outline-0', 'fs-5');
//                 input.placeholder  = '0 đ';

//                 const button = document.createElement('button');
//                 button.type = 'button';
//                 button.className = 'btn circle-button';
//                 button.dataset.confirmLabel = 'Confirm expense';
//                 button.dataset.editLabel = 'Edit expense';
//                 button.setAttribute('aria-label', button.dataset.editLabel);

//                 const icon = document.createElement('i');
//                 icon.className = 'fa-solid fa-circle-check';
//                 icon.setAttribute('aria-hidden', 'true');
//                 button.append(icon);

//                 if(amount !== null && Number.isFinite(amount) && amount > 0){
//                     input.value = formatVND(amount);
//                     input.disabled = true;
//                     input.dataset.expenseIndex = String(index);
//                 }
                
//                 inputBox.append(input, button);
//                 expenseList.append(inputBox);
//                 liveFormatted(input);
                
//                 expenseList.scrollTop = expenseList.scrollHeight;
//                 adjustExpenseListLayout(expenseList);
//             })

//             if(Array.isArray(cate.expense) && !cate.expense.length){
//                 const inputBox = document.createElement('div');
//                 inputBox.className = 'input-box';
//                 inputBox.style.margin = '8px 0 0 0';

//                 const input = document.createElement('input');
//                 input.type = "text";
//                 input.className = "spent-amount";
//                 input.classList.add('rounded-3', 'outline-0', 'fs-5');
//                 input.placeholder  = '0 đ';

//                 const button = document.createElement('button');
//                 button.type = 'button';
//                 button.className = 'btn circle-button';
//                 button.dataset.confirmLabel = 'Confirm expense';
//                 button.dataset.editLabel = 'Edit expense';
//                 button.setAttribute('aria-label', button.dataset.confirmLabel);

//                 const icon = document.createElement('i');
//                 icon.className = 'fa-regular fa-circle';
//                 icon.setAttribute('aria-hidden', 'true');
//                 button.append(icon);

//                 inputBox.append(input, button);
//                 expenseList.append(inputBox);
//                 liveFormatted(input);
//             }
//             updateRemainingDisplay(cate, remainingInput);
//         })
//         updateTotal();
//     }catch(error){
//         alert('Unable to restore data.');
//     }
// }

addNewExpense();
function addNewExpense(){
    addExpenseButton.forEach((button, index) => {
        button.addEventListener('click', (e) => {
            const input = button.parentElement.querySelector('.spent-amount');
            const section = button.closest("section");

            if(input.value){
                const expenseBox = document.createElement('div');
                expenseBox.className = 'expense-box';
                expenseBox.classList.add('d-flex', 'justify-content-between', 'mb-2', 'pb-2', 'border-bottom');
                
                const noteText = document.createElement('p');
                noteText.className = 'note-text';
    
                const expenseText = document.createElement('p');
                expenseText.className = 'expense-text';
    
                const icon = document.createElement('i');
                icon.className = 'delete-button';
                icon.classList.add('fa-solid', 'fa-x')
                icon.style.color = 'hsl(168, 69%, 20%)';

                const note = button.parentElement.querySelector('.note-box');
                const spentAmount = input.value;
                const speantNote = note.value;
    
                if(note){
                    noteText.textContent = speantNote;
                }
                expenseText.textContent = spentAmount;


                input.value = '';
                note.value = '';
                expenseText.append(icon);
                expenseBox.append(noteText, expenseText);
    
                expenseLists[index].append(expenseBox);
                expenseLists[index].scrollTop = expenseLists[index].scrollHeight;
                updateSection(section, spentAmount);
    
                // const expenseList = button.previousElementSibling;
                // adjustExpenseListLayout(expenseList);
            }else{
                input.focus();
            }
        })
    })
}

// function adjustExpenseListLayout(element){
//     const inputs = element.querySelectorAll('input.spent-amount');
//     const circleButtons = element.querySelectorAll('button.circle-button');
    
//     if(element.clientHeight >= 148){
//         const width = window.innerWidth;
//         let inputWidth = '97%';
//         let buttonRight = '5%';

//         if(width < 600){
//             inputWidth = '98%';
//         }else if(width < 768){
//             inputWidth = '98%';
//             buttonRight = '4%';
//         }else if(width < 840){
//             inputWidth = '98%';
//             buttonRight = '7%';
//         }

//         inputs.forEach(input => input.style.width = inputWidth);
//         circleButtons.forEach(button => button.style.right = buttonRight);
//     }
// }

// updateTotal();
function updateTotal(){
    let totalSpent = 0;
    let totalRemaining = 0;
    
    for(const cate of data){
        const spentAmount = cate.expense.reduce((sum, amount) => sum += amount, 0);
        totalSpent += spentAmount;

        if(cate.remaining === 0 && cate.expense.length > 0) continue;
        
        totalRemaining += cate.remaining === 0 ? cate.allocation : cate.remaining;
        console.log(totalRemaining);
    }
    
    totalSpentText.textContent = formatVND(totalSpent);
    totalRemainingText.textContent = formatVND(totalRemaining);
}

function updateRemainingDisplay(category, remaining){
    const totalSpentPerSection = category
        ? category.expense.reduce((sum, amount) => sum + amount, 0)
        : 0;
    const remainingAmount = category.allocation - totalSpentPerSection;
    category.remaining = remainingAmount;
    
    remaining.textContent = formatVND(category.remaining);

    // alertOverBudget(remaining, remaining);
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