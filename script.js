let currentDisplay = "00";
let carryNumber = null;
let operation = null;
let acceptNewInput = true;

// get elements
const display = document.querySelector(".calculator-display");
const numberButtons = document.querySelectorAll(".button-number");
const operatorButtons = document.querySelectorAll(".button-operator");
const clearButton = document.querySelector(".button-clear");
const deleteButton = document.querySelector(".button-del");
const decimalButton = document.querySelector(".button-decimal");
const equalButton = document.querySelector(".equal-sign");
const logMessagesContainer = document.querySelector(".log-messages");

// Initialize display with currentDisplay value
display.textContent = currentDisplay;

//logger
function logMessage(message) {
  logMessagesContainer.appendChild(document.createElement("li")).textContent =
    message;
}

// display output
function updateDisplay(data) {
  display.textContent = data;
}

// Clear button functionality
clearButton.addEventListener("click", () => {
  currentDisplay = "00";
  carryNumber = null;
  operation = null;
  display.textContent = currentDisplay;

  logMessagesContainer.innerHTML = ""; // Clear log messages
});

// Delete button functionality
deleteButton.addEventListener("click", () => {
  if (currentDisplay.length === 1) {
    currentDisplay = "0";
  } else {
    currentDisplay = currentDisplay.slice(0, -1);
  }
  display.textContent = currentDisplay;
});

// handle Mathematical operations
const operate = (num1, num2, operator) => {
  let result;
  switch (operator) {
    case "+":
      result = num1 + num2;
      break;
    case "-":
      result = num1 - num2;
      break;
    case "*":
      result = num1 * num2;
      break;
    case "/":
      result = num2 !== 0 ? num1 / num2 : "Error";
      break;
    default:
      return num2;
  }

  if (result === "Error") return result;

  // Fix floating point precision issues (e.g. 0.1 + 0.2 = 0.30000000000000004)
  // Rounding to 10 decimal places should be sufficient for a basic calculator
  return Math.round(result * 10000000000) / 10000000000;
};

// Number button functionality
numberButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.getAttribute("data-value");

    if (acceptNewInput) {
      currentDisplay = value;
      acceptNewInput = false;
    } else {
      currentDisplay += value;
    }
    updateDisplay(currentDisplay);
  });
});

// decimal button functionality
decimalButton.addEventListener("click", () => {

  if(currentDisplay?.includes(".")) {
    return;
  }
  
  if (acceptNewInput) {
    currentDisplay = "0.";
    acceptNewInput = false;
  } 
  else{
    currentDisplay += ".";
  }
  updateDisplay(currentDisplay);
});


// Operator button functionality
operatorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const operator = button.getAttribute("data-operator");

    //if no previous input and current display is "00", do nothing
    if (acceptNewInput) {
      operation = operator;
      return;
    }

    //if this is the first number to be operated, store it and the operator, reset display for next input
    if (carryNumber === null) {
      carryNumber = parseFloat(currentDisplay);
      operation = operator;
      currentDisplay = "0";
      acceptNewInput = true;
      updateDisplay(currentDisplay);
      logMessage(
        "Stored first number and operator, reset display for next input"
      );
      return;
    }

    if (operation !== null && carryNumber !== null) {
      let newNumber = parseFloat(currentDisplay);
      let result = operate(carryNumber, newNumber, operation);

      //update display and carryNumber with result
      carryNumber = result;
      currentDisplay = "0";
      operation = operator;
      acceptNewInput = true;
      updateDisplay(currentDisplay);
      logMessage(
        "Result: " +
          result +
          ", updated carryNumber " +
          carryNumber +
          " and reset display"
      );
      return;
    }


    if (carryNumber !== null && operation === null) {
      operation = operator;
      currentDisplay = "0";
      display.textContent = currentDisplay;
      logMessage("Set operation to " + operation + " and reset display");
      return;
    }
    logMessage("No valid state to perform operation");
  });
});



// Equal button functionality
equalButton.addEventListener("click", () => {
  const currentStateSnapshot = `carryNumber: ${carryNumber}, operation: ${operation}, currentDisplay: ${currentDisplay}`;
  logMessage("EQ Pressed. Current state: " + currentStateSnapshot);
  // allow new input after equals
  acceptNewInput = true;

  //if no carry number, do nothing
  if (carryNumber === null) {
    logMessage("No carry number, nothing to compute");
    return;
  }
  // if carry number exists but no operation, just display carry number
  if (carryNumber !== null && operation === null) {
    logMessage("No operation to perform, displaying carry number");
    currentDisplay = carryNumber.toString();
    updateDisplay(currentDisplay);
    return;
  }
  // if carry number and operation exist, perform operation
  if (carryNumber !== null && operation !== null) {
    let newNumber = parseFloat(currentDisplay);
    let result = operate(carryNumber, newNumber, operation);

    //update display and carry number
    currentDisplay = result.toString();
    carryNumber = null;
    operation = null;
    updateDisplay(currentDisplay);
    logMessagesContainer.appendChild(
      document.createElement("ul")
    ).textContent = `EQ: carryNumber: ${carryNumber}, operation: ${operation}, currentDisplay: ${currentDisplay}`;

    return;
  }
});
