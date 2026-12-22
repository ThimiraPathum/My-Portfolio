A model can look convincing in a notebook and disappoint on new data. Before changing the algorithm, ask a less glamorous question: what information was available when each part of the workflow was fitted?

Cross-validation helps you evaluate a modelling procedure on held-out observations. But a sensible split is only part of the job. Preprocessing, model selection and the final evaluation need to respect the same boundary. This is where scikit-learn pipelines are useful—and where it is easy to expect too much from them. [1](https://scikit-learn.org/stable/modules/cross_validation.html)

## Decide what you are evaluating

During k-fold cross-validation, each fold takes a turn as validation data while the remaining folds are used for training. The resulting scores describe performance across those splits. They do not prove that the procedure will generalise to every future setting.

Keep a final test set separate while comparing model settings. Otherwise, repeatedly selecting the configuration that looks best on that test set makes the test data part of the selection process. Think of cross-validation as the development workspace and the final test as a later check on the selected procedure. [1](https://scikit-learn.org/stable/modules/cross_validation.html)

## Two preprocessing mistakes that are easy to confuse

**Inconsistent preprocessing** means the model receives data represented differently during training and evaluation. For example, training on scaled features and then predicting on unscaled test features creates a mismatch. That mistake is not, by itself, evidence that test information leaked into training.

**Data leakage** happens when information that should be unavailable influences model building. A scaler fitted on the entire dataset before cross-validation has already used the validation observations to estimate its transformation. Splitting the transformed data afterward does not undo that exposure.

The distinction changes the fix. For inconsistency, apply the training-fitted transformation to the evaluation data. For leakage, move the fitting of that transformation inside the training portion of each split. [2](https://scikit-learn.org/stable/common_pitfalls.html)

## Put the whole fitted procedure inside the pipeline

Consider an illustrative classification workflow with scaling followed by logistic regression. Pass the pipeline itself to cross-validation. Each fold then fits both the scaler and classifier using its training observations; the validation observations receive the fitted transformation without contributing to its parameters. [2](https://scikit-learn.org/stable/common_pitfalls.html)

```python
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)

model = make_pipeline(
    StandardScaler(),
    LogisticRegression(max_iter=1000),
)

# Evaluate the complete procedure on the development data.
cv_scores = cross_val_score(
    model, X_train, y_train, cv=5, scoring="accuracy"
)

# After model choices are settled, fit and evaluate once on the test set.
model.fit(X_train, y_train)
test_accuracy = model.score(X_test, y_test)
```

This is a small illustrative example, not a benchmark or a recommended model for every dataset. The important detail is the location of `StandardScaler`: it is inside `model`, not fitted once before `cross_val_score`. If you compare several configurations, do that comparison on the development data before inspecting `test_accuracy`.

## Know what the pipeline cannot decide

A pipeline organises the operations you put inside it. It cannot correct a feature that already contains information unavailable at prediction time, or undo preprocessing you fitted outside it. It also does not decide whether your validation split resembles the situation in which the model will be used.

For example, grouped observations or time-ordered data may need a different splitting strategy from ordinary shuffled folds. Choose that strategy around the prediction task rather than treating a default split as universal. [1](https://scikit-learn.org/stable/modules/cross_validation.html) [2](https://scikit-learn.org/stable/common_pitfalls.html)

## Check the boundary before trusting the score

1. Set aside the final test data before making modelling choices.
2. Put learned preprocessing steps inside the procedure passed to cross-validation.
3. Check whether groups or time order require a specialised splitter.
4. Compare configurations using development folds, keeping the final test untouched.
5. Evaluate the selected procedure on the final test and explain the limits of that estimate.

The practical question is not simply “Did I use a pipeline?” It is “Could any operation learn something from the observations it was supposed to be evaluated on?” Following that question through the workflow is more useful than relying on a reassuring score alone. [1](https://scikit-learn.org/stable/modules/cross_validation.html) [2](https://scikit-learn.org/stable/common_pitfalls.html)

## References

1. [scikit-learn: Cross-validation—evaluating estimator performance](https://scikit-learn.org/stable/modules/cross_validation.html)
2. [scikit-learn: Common pitfalls and recommended practices](https://scikit-learn.org/stable/common_pitfalls.html)
