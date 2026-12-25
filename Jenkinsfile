
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo 'Source code checked out from GitHub'
                sh 'git --version'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building Playwright Docker image...'
                sh 'docker build -t playwright-opencart .'
            }
        }

        stage('Run E2E Tests') {
            steps {
                echo 'Running Playwright E2E tests...'
                sh 'docker run --rm playwright-opencart e2e'
            }
        }
    }

    post {
        success {
            echo 'Playwright E2E tests completed successfully!'
        }

        failure {
            echo 'Playwright E2E tests failed. Check the console output.'
        }
    }
}
