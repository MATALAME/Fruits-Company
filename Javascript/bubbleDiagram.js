//1. Grab the local fruit dataset so the visualization is available without a third-party API.
d3.csv("./all.csv")
    .then(rows => {
        const data = rows.map(row => ({
            name: row.name,
            family: row.family,
            nutritions: {
                calories: Number(row["nutritions__calories"]),
                protein: Number(row["nutritions__protein"]),
                sugar: Number(row["nutritions__sugar"]),
                carbohydrates: Number(row["nutritions__carbohydrates"])
            }
        }));
        createBubbles(data);
    })
    .catch(error => {
        console.error("Unable to load fruit data for the bubble chart:", error);
        document.querySelector("#force").textContent = "The fruit guide could not load. Please refresh to try again.";
    });

// Global variables, I did this so the data can be accessible to all the functions and the bubbles too
//let data;
//let Bubbles;

//2. SET UP/ CREATE SVG
let Bubbles;
let HEIGHT = Math.min(540, Math.max(360, window.innerHeight * 0.62)),
    WIDTH = Math.max(320, document.querySelector("#force").clientWidth - 36);

    let svg = d3
    .select("#force")
    .append("svg")
    .attr("height", HEIGHT)
    .attr("width", WIDTH)
      .attr("viewBox", `0 0 ${WIDTH} ${HEIGHT}`)
      .attr("role", "img")
      .attr("aria-label", "Interactive bubble chart of fruit calories")
    // .style("background-color", "#f3f3f3")  // The SVG looked flat on the page and I decided to make the background a bit grey to make it stand out. 
    .style("border-radius", "20px"); 

// Create Scales
let rScale;

const colorScale = d3.scaleThreshold()
    .domain([25, 50, 75, 100])
    .range(["#dce8c6", "#a5c284", "#6c9b64", "#3f714d", "#244a37"]);

const calorieRanges = ["0-25", "25-50", "50-75", "75-100", "More than 100"];

function createBubbles(data) {
  // 3. Create Scales
  const rScale = d3.scaleSqrt()
      .domain([0, d3.max(data, d => d.nutritions.calories)])
      .range([10, 60]);

  // 4. Create Bubbles
  Bubbles = svg
      .selectAll("circle")
      .data(data)
      .enter()
      .append("circle")
      .attr("r", d => rScale(d.nutritions.calories))
      .attr("cy", d => HEIGHT / 2 - 30)
      .style("fill", d => colorScale(d.nutritions.calories)) 
      .style("visibility", "visible");


  // 5. Create Tooltip
  const tooltip = d3.select("#tooltip");


  Bubbles
      .on("mouseenter", function (event, d) {
          tooltip
              .style("visibility", "visible")
              .text(`${d.name}: ${d.nutritions.calories} kcal, ${d.nutritions.protein}g protein`);
      })
      .on("mousemove", function (event) {
          tooltip
              .style("top", (event.pageY + 10) + "px")
              .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseleave", function () {
          tooltip.style("visibility", "hidden");
      });

  // 6. Set up the force simulation
  const forceX = d3.forceX(WIDTH / 2).strength(0.05);
  const forceY = d3.forceY(HEIGHT / 2).strength(0.05);
  const collideForce = d3.forceCollide(d => rScale(d.nutritions.calories) + 2);
  const manyBody = d3.forceManyBody().strength(-30);

  const forceXSplit = d3.forceX(d => {
      if (d.nutritions.calories < 50) {
          return WIDTH / 4;
      }
      return (WIDTH * 3) / 4;
  }).strength(0.05);

  const simulation = d3
      .forceSimulation(data)
      .force("x", forceX)
      .force("y", forceY)
      .force("forceCollide", collideForce)
      .force("manyBody", manyBody);

  simulation.on("tick", function () {
      Bubbles.attr("cx", d => d.x).attr("cy", d => d.y);
  });

  // 7. Add calorie-range headings for the split view.
  const weightLossHeading = svg.append("text")
      .attr("class", "weight-loss-heading")
      .text("LOWER CALORIES")
      .attr("font-size", "16px")
      .attr("font-weight", "bold")
      .attr("x", WIDTH / 4)
      .attr("y", 30) 
      .attr("text-anchor", "middle")
      .style("visibility", "hidden"); // Starts off as hidden, and only be visible on click.

  const weightGainHeading = svg.append("text")
      .attr("class", "weight-gain-heading")
      .text("HIGHER CALORIES")
      .attr("font-size", "16px")
      .attr("font-weight", "bold")
      .attr("x", (WIDTH * 3) / 4)
      .attr("y", 30) 
      .attr("text-anchor", "middle")
      .style("visibility", "hidden"); // Also starts off as hidden, and only be visible on click.

  // 8. Button clicks
  d3.select("#split").on("click", function () {
      simulation.force("x", forceXSplit).alphaTarget(0.6).restart();
      // Show the headings when "All" is clicked
      weightLossHeading.style("visibility", "visible");
      weightGainHeading.style("visibility", "visible");
  });

  d3.select("#combine").on("click", function () {
      simulation.force("x", forceX).alphaTarget(0.9).restart();
      // Hide the headings when "Weight Management" button is pressed. 
      weightLossHeading.style("visibility", "hidden");
      weightGainHeading.style("visibility", "hidden");
  });

  d3.select("#familyDropdown").on("change", function() {
    const selectedFamily = d3.select(this).property("value");

    Bubbles.style("visibility", d => {
        // Shows all bubbles when the "All" option is selected by the user
        if (selectedFamily === "All") {
            return "visible";
        } 
        return d.family === selectedFamily ? "visible" : "hidden";
    });
});

function createLegend() {
    const legendWidth = 20;  // Width of the legend color boxes
    const legendHeight = 20; // Height of the legend color boxes
    const legendSpacing = 10; // Space in between the legend boxes
    const legendX = WIDTH - 300;  //The legend kept going off-screen so I kept adjusting the amount to ensure its a suitable range
    const legendY = 150;  

    const legend = svg.append("g")
      .attr("class", "legend")
      .attr("transform", `translate(${legendX}, ${legendY})`);

    svg.append("text")
      .attr("x", legendX) 
      .attr("y", legendY - 20) 
      .attr("font-size", "16px") 
      .attr("font-weight", "bold") 
      .text("Calories");
  
    // Colour for eachh calorie range
    legend.selectAll("rect")
      .data(colorScale.range())  // Refering to the colour range we created. 
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d, i) => i * (legendHeight + legendSpacing))  //Puts the colours in a rectangle
      .attr("width", legendWidth)
      .attr("height", legendHeight)
      .style("fill", d => d);  
  
    // Labels for each calorie range
    legend.selectAll("text")
      .data(calorieRanges)  // Bind the calorie range labels
      .enter()
      .append("text")
      .attr("x", legendWidth + 10)  // I struggled to put the text next to the respective colour box, I asked AI because I was struggling, it explained to me that since the width is 20, I needed to add additional pixels to ensure that its not positioned at the edge of the box. So I added 10 to give better readability.
      .attr("y", (d, i) => i * (legendHeight + legendSpacing) + legendHeight / 1.5)  // Aligns the text vertically
      .text(d => d)  
      .attr("font-size", "14px")
      .attr("fill", "#000");  
  }
  
  createLegend();
}





